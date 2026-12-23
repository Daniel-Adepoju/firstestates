"use client"

import { useEffect, useState } from "react"
import { ChevronUp } from "lucide-react"

export default function LandingScrollToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleScroll = () => setVisible(window.scrollY > 640)

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      aria-label="Back to top"
      title="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-5 right-5 z-50 inline-flex size-11 items-center justify-center rounded-full border border-white/20 bg-[#032679]/95 text-white shadow-xl shadow-slate-950/20 backdrop-blur transition hover:-translate-y-1 hover:bg-[#0440c8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f7b657] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <ChevronUp size={20} aria-hidden="true" />
    </button>
  )
}
