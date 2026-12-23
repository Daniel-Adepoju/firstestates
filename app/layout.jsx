import "./globals.css"
import "next-cloudinary/dist/cld-video-player.css"
import { DarkModeProvider } from "@lib/DarkModeProvider"
import Script from "next/script"
import Nav from "@components/Nav"
import { auth } from "@auth"
import Image from "next/image"
import Link from "next/link"
import AblyClientProvider from "@lib/AblyProvider"
import User from "@utils/user"
import Provider from "@utils/sessionProvider"
import ReactQueryProvider from "@utils/ReactQueryProvider"
import Toast from "@utils/Toast"
import { Toaster } from "sonner"
import PushNotificationRegistrar from "@components/PushNotificationRegistrar"

const baseUrl = (
  process.env.NEXT_PUBLIC_BASE_URL ??
  process.env.BASE_URL ??
  "http://localhost:3000"
).replace(/\/+$/, "")

export const metadata = {
  metadataBase: new URL(baseUrl),

  title: {
    default: "First Estates | Find Your Perfect Student Home",
    template: "%s | First Estates",
  },

  description:
    "Discover student housing and residential properties with First Estates. Explore available properties, connect with agents, and find a place that feels like home.",

  applicationName: "First Estates",

  keywords: [
    "First Estates",
    "first estates",
    "student houses near lasu",
    "student houses near unilag",
    "student accommodation",
    "student housing",
    "student apartments",
    "student hostels",
    "residential properties",
    "houses for rent",
    "apartments for rent",
    "property listings",
    "real estate",
    "find student accommodation",
    "property agents",
  ],

  authors: [
    {
      name: "First Estates",
    },
  ],

  creator: "First Estates",
  publisher: "First Estates",

  category: "Real Estate",

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_NG",
    url: baseUrl,
    siteName: "First Estates",

    title: "First Estates | Find Your Perfect Student Home",

    description:
      "Find student accommodation and residential properties with First Estates. Discover properties, explore locations and connect with property agents.",

    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "First Estates - Find Your Perfect Home",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "First Estates | Find Your Perfect Student Home",

    description:
      "Discover student housing and residential properties. Find your next home with First Estates.",

    images: ["/og.png"],
  },

  icons: {
    icon: "/logo/favicon.png",
    shortcut: "/logo/favicon.png",
    apple: "/logo/favicon.png",
  },
}

export default async function RootLayout({ children }) {
  const session = await auth()

  if (session?.user?.banStatus === true) {
    return (
      <html
        lang="en"
        suppressHydrationWarning
      >
        <meta
          name="color-scheme"
          content="light dark"
        />
        <body className="text-foreground whitespace-pre-wrap break-words">
          <div className="mx-auto mt-50">
            <h1 className="text-3xl font-bold mx-auto text-center">Access Denied</h1>
            <p>
              Your account has been banned. Please contact support if you believe this is a mistake.
            </p>

            <p>
              <span>Contact email support at:</span>
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=firstestatesng@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="quickLink ml-1"
              >
                firstestatesng@gmail.com
              </a>
            </p>
            <div className="mx-auto text-center w-80">or contact support on</div>
            <div className="flex items-center justify-center w-80 mx-auto gap-2">
              <Link
                href="https://instagram.com/yourusername"
                target="_blank"
              >
                <Image
                  src="/icons/instagram.svg"
                  alt="instagram"
                  width={30}
                  height={30}
                />
              </Link>

              <Link
                href="https://wa.me/2340000000000"
                target="_blank"
              >
                <Image
                  src="/icons/whatsapp.svg"
                  alt="whatsapp"
                  width={40}
                  height={40}
                />
              </Link>

              <Link
                href="https://twitter.com/yourusername"
                target="_blank"
              >
                <Image
                  src="/icons/x.svg"
                  alt="X"
                  width={40}
                  height={40}
                />
              </Link>
            </div>
          </div>
        </body>
      </html>
    )
  }

  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <Script
          src="https://js.paystack.co/v2/inline.js"
          strategy="beforeInteractive"
        />
        <script>
          {`
    (function() {
        const storedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        //  document.documentElement.classList.add(storedTheme');
        if (storedTheme === 'dark' || (!storedTheme && prefersDark)) {
          document.documentElement.classList.add('dark');
        }
    })();
  `}
        </script>
      </head>
      <body>
        {/* <AblyClientProvider> */}
        <DarkModeProvider>
          <ReactQueryProvider>
            <Provider>
              <User>
                <PushNotificationRegistrar />
                <Toast>{children}</Toast>
                <Toaster position="top-right" closeButton richColors theme="system" />
              </User>
            </Provider>
          </ReactQueryProvider>
        </DarkModeProvider>

        {/* </AblyClientProvider> */}
      </body>
    </html>
  )
}
