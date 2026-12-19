'use server'
import { connectToDB } from "@utils/database"
import Notification from "@models/notification"
import {auth} from '@auth'
import DeviceToken from '@models/deviceToken'
import User from '@models/user'
import type { Message } from "firebase-admin/messaging"

type UserWithRole = {
  id: string;
  role?: string;
  [key: string]: any;
};
type NotificationOptions = {
  isReport?: boolean,
  listingId?: string,
}

const FCM_BATCH_SIZE = 500

const getFirebaseMessaging = async () => {
  const { cert, getApp, getApps, initializeApp } = await import("firebase-admin/app")
  const { getMessaging } = await import("firebase-admin/messaging")

  const adminApp = getApps().length
    ? getApp()
    : initializeApp({
        credential: cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
        }),
      })

  return getMessaging(adminApp)
}

const isInvalidDeviceTokenError = (error?: { code?: string }) =>
  error?.code === "messaging/invalid-registration-token" ||
  error?.code === "messaging/registration-token-not-registered"

export const markAsRead = async(notificationId:string) => {
 
 
    const userId = (await auth())?.user?.id
 
     try {
await connectToDB()
const notification = await Notification.findOne({_id: notificationId})
 const isRead = notification?.readBy.includes(userId)
if (!isRead) {
  await Notification.updateOne(
    { _id: notificationId },
    { $addToSet: { readBy: userId } },
    { runValidators: true }
  );
} else {return}

     }

     catch(err) {
        console.log(err)
     }
}


export const clearAllNotifications = async({isReport,listingId}: NotificationOptions = {}) => {
  const session = await auth() as UserWithRole | null
  const userId = session?.user?.id
  const role = session?.user?.role

  try {
    // clear All

    await connectToDB()
    await Notification.deleteMany({userId: userId})
  
  // deleting type of report listing  
  if (isReport) {
  await Notification.deleteMany({listingId,type:'report_listing'})
  }
    //clear batch
     await Notification.updateMany(
    {mode: `broadcast-${role}`},
    {$addToSet:{ clearedBy: userId}},
    { runValidators: true }
  )
  }  catch (err) {
 console.error(err)
  }
}

export const clearSingleNotification = async(notificationId:string,isReport=false,listingId?:string) => {
  const userId = (await auth())?.user?.id

  try {
    await connectToDB()
    if (isReport) {
    await Notification.deleteOne({_id: notificationId, listingId, type:'report_listing'})
  }
    await Notification.deleteOne({_id: notificationId, userId: userId})
    await Notification.updateOne(
      {_id: notificationId},
      {$addToSet: {clearedBy: userId}},
      { runValidators: true } 
    )    
  } catch (err) {
    console.log(err)
  }
}

export const sendNotification = async(val: Record<string, unknown>) => {
  await connectToDB()
  try {
    const newNotification = new Notification(val)
    await newNotification.save()

    const userId = typeof val.userId === "string" ? val.userId : undefined
    if (!userId || val.push === false) return

    const recipient = await User.findById(userId)
      .select("settings.notifications.messages")
      .lean<{ settings?: { notifications?: { messages?: boolean } } }>()
    if (recipient?.settings?.notifications?.messages === false) return

    const devices = await DeviceToken.find({ user: userId }).select("token").lean()
    if (!devices.length) return

    const messaging = await getFirebaseMessaging()
    const title = "First Estates"
    const body = typeof val.message === "string" && val.message.trim()
      ? val.message
      : "You have a new notification"
    const data = {
      type: String(val.type || "notification"),
      listingId: String(val.listingId || ""),
    }

    for (let index = 0; index < devices.length; index += FCM_BATCH_SIZE) {
      const batch = devices.slice(index, index + FCM_BATCH_SIZE)
      const messages: Message[] = batch.map((device) => ({
        token: device.token,
        notification: { title, body },
        data,
      }))
      const response = await messaging.sendEach(messages)

      const invalidTokens = response.responses
        .map((result, responseIndex) => result.success || !isInvalidDeviceTokenError(result.error)
          ? null
          : batch[responseIndex].token)
        .filter((token): token is string => Boolean(token))

      if (invalidTokens.length) {
        await DeviceToken.deleteMany({ user: userId, token: { $in: invalidTokens } })
      }
    }
  } catch(err) {
   console.error("Firebase notification failed", err)
  }
}

