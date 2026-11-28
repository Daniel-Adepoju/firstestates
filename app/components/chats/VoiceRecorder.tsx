
"use client"

import { Loader2, Mic, Pause, Play, Send, Square, Trash2 } from "lucide-react"
import { useEffect, useRef, useState } from "react"

type Props = {
  onSend: (audio: { url: string; duration: number; waveform: number[] }) => Promise<void>
  disabled?: boolean
  onActiveChange?: (active: boolean) => void
}

type State = "idle" | "recording" | "paused" | "ready" | "uploading" | "error"

const time = (value: number) =>
  `${Math.floor(value / 60)}:${String(Math.floor(value % 60)).padStart(2, "0")}`

export default function VoiceRecorder({
  onSend,
  disabled,
  onActiveChange,
}: Props) {
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const chunks = useRef<Blob[]>([])
  const started = useRef(0)
  const paused = useRef(0)
  const cancelling = useRef(false)
  const sendAfterStop = useRef(false)
  const finalDuration = useRef(0)
  const waveformRef = useRef<number[]>([])

  const [state, setState] = useState<State>("idle")
  const [duration, setDuration] = useState(0)
  const [waveform, setWaveform] = useState<number[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    return () => {
      stream.current?.getTracks().forEach((track) => track.stop())
    }
  }, [])

  useEffect(() => {
    if (state !== "recording") return

    const timer = window.setInterval(() => {
      const currentDuration =
        paused.current + (Date.now() - started.current) / 1000

      finalDuration.current = currentDuration
      setDuration(currentDuration)
    }, 100)

    return () => window.clearInterval(timer)
  }, [state])

  const uploadAndSend = async () => {
    if (!chunks.current.length) return

    setState("uploading")

    try {
      const blob = new Blob(chunks.current, { type: "audio/webm" })
      const file = new File([blob], `voice-${Date.now()}.webm`, {
        type: "audio/webm",
      })

      const form = new FormData()
      form.append("file", file)
      form.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "",
      )

      const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME

      if (!cloud || !process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET) {
        throw new Error("Voice storage is not configured.")
      }

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud}/video/upload`,
        {
          method: "POST",
          body: form,
        },
      )

      if (!response.ok) throw new Error("Voice upload failed.")

      const result = await response.json()

      await onSend({
        url: result.secure_url,
        duration: finalDuration.current,
        waveform: waveformRef.current,
      })

      cancel()
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to send recording.")
      setState("error")
    }
  }

  const start = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        throw new Error("Voice recording is not supported in this browser.")
      }

      cancelling.current = false
      sendAfterStop.current = false
      paused.current = 0
      finalDuration.current = 0
      waveformRef.current = []

      setDuration(0)
      setWaveform([])
      setError("")

      stream.current = await navigator.mediaDevices.getUserMedia({
        audio: true,
      })

      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : "audio/webm"

      const instance = new MediaRecorder(stream.current, {
        mimeType: mime,
      })

      chunks.current = []

      instance.ondataavailable = (event) => {
        if (event.data.size) {
          chunks.current.push(event.data)

          const nextWaveform = [
            ...waveformRef.current.slice(-47),
            0.25 + Math.min(0.75, event.data.size / 100000),
          ]

          waveformRef.current = nextWaveform
          setWaveform(nextWaveform)
        }
      }

      instance.onstop = () => {
        stream.current?.getTracks().forEach((track) => track.stop())
        stream.current = null

        if (cancelling.current) return

        if (sendAfterStop.current) {
          sendAfterStop.current = false
          void uploadAndSend()
        } else {
          setState("ready")
        }
      }

      instance.onerror = () => {
        setError("Recording was interrupted.")
        setState("error")
      }

      recorder.current = instance
      started.current = Date.now()

      instance.start(180)

      setError("")
      setState("recording")
      onActiveChange?.(true)
    } catch (e) {
      setError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Microphone permission was denied."
          : e instanceof Error
            ? e.message
            : "Unable to access your microphone.",
      )

      setState("error")
    }
  }

  const getCurrentDuration = () => {
    if (recorder.current?.state === "recording") {
      return paused.current + (Date.now() - started.current) / 1000
    }

    return paused.current
  }

  const stop = () => {
    finalDuration.current = getCurrentDuration()
    setDuration(finalDuration.current)

    if (recorder.current?.state !== "inactive") {
      recorder.current?.stop()
    }
  }

  const sendDirectly = () => {
    // if (!recorder.current || chunks.current.length === 0) return
if (!recorder.current) return
    finalDuration.current = getCurrentDuration()
    setDuration(finalDuration.current)

    if (recorder.current.state === "inactive") {
      void uploadAndSend()
      return
    }

    sendAfterStop.current = true
    recorder.current.stop()
  }

  const pauseRecording = () => {
    if (recorder.current?.state === "recording") {
      paused.current += (Date.now() - started.current) / 1000
      finalDuration.current = paused.current

      setDuration(paused.current)
      recorder.current.pause()
      setState("paused")
    }
  }

  const resume = () => {
    if (recorder.current?.state === "paused") {
      started.current = Date.now()
      recorder.current.resume()
      setState("recording")
    }
  }

  const cancel = () => {
    cancelling.current = true
    sendAfterStop.current = false

    if (recorder.current?.state !== "inactive") {
      recorder.current?.stop()
    }

    recorder.current = null

    stream.current?.getTracks().forEach((track) => track.stop())
    stream.current = null

    chunks.current = []
    paused.current = 0
    finalDuration.current = 0
    waveformRef.current = []

    setDuration(0)
    setWaveform([])
    setError("")
    setState("idle")

    onActiveChange?.(false)
  }

  if (state === "idle") {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={start}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-50"
        aria-label="Record voice message"
      >
        <Mic size={19} />
      </button>
    )
  }

  return (
    <div
      className="flex w-full min-h-12 flex-1 items-center gap-2 rounded-2xl border border-primary/30 bg-primary/5 px-3"
      role="status"
    >
      {state === "error" ? (
        <span className="min-w-0 flex-1 text-xs text-red-600">
          {error}
        </span>
      ) : (
        <>
          <span
            className={`h-2.5 w-2.5 rounded-full bg-red-500 ${
              state === "recording" ? "animate-pulse" : ""
            }`}
          />

          <span className="w-12 font-mono text-sm">
            {time(duration)}
          </span>

          <div className="flex min-w-0 flex-1 items-center gap-1">
            {Array.from({ length: 28 }, (_, i) => (
              <span
                key={i}
                className="h-5 w-1 rounded-full bg-primary/50"
                style={{
                  transform: `scaleY(${
                    waveform[i] ? 1 + waveform[i] * 2 : 0.45
                  })`,
                }}
              />
            ))}
          </div>
        </>
      )}

      <button
        type="button"
        onClick={cancel}
        className="p-2 text-red-500"
        aria-label="Cancel recording"
      >
        <Trash2 size={17} />
      </button>

      {state === "recording" && (
        <button
          type="button"
          onClick={pauseRecording}
          className="p-2"
          aria-label="Pause recording"
        >
          <Pause size={17} />
        </button>
      )}

      {state === "paused" && (
        <button
          type="button"
          onClick={resume}
          className="p-2"
          aria-label="Resume recording"
        >
          <Play size={17} />
        </button>
      )}

      {(state === "recording" || state === "paused") && (
        <>
          <button
            type="button"
            onClick={stop}
            className="p-2"
            aria-label="Finish recording"
            title="Finish recording"
          >
            <Square size={17} />
          </button>

          <button
            type="button"
            onClick={sendDirectly}
            className="rounded-full flex items-center justify-center  bg-primary p-2 text-primary-foreground"
            aria-label="Send voice message now"
            title="Send voice message"
          >
            <Send size={16} />
          </button>
        </>
      )}

      {state === "ready" && (
        <button
          type="button"
          onClick={uploadAndSend}
          className="flex items-center justify-center rounded-full bg-primary p-2 text-primary-foreground"
          aria-label="Send recording"
        >
          <Send size={16} />
        </button>
      )}

      {state === "uploading" && (
        <Loader2 size={18} className="animate-spin" />
      )}
    </div>
  )
}
