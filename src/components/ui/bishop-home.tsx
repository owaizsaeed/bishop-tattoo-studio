import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { BishopHeader } from "./bishop-header"

const phrases = ["WEAR YOUR STORY.", "MAKE YOUR MARK."]
const rows = Array.from({ length: 12 }, (_, index) => phrases[index % phrases.length])
const motionSetting = "bishop-hero-motion"
const reducedMotionQuery = "(prefers-reduced-motion: reduce)"

function readMotionSetting() {
  try {
    return localStorage.getItem(motionSetting) !== "off"
  } catch {
    return true
  }
}

export function BishopHome({ ready }: { ready: boolean }) {
  const [motionEnabled, setMotionEnabled] = useState(readMotionSetting)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia(reducedMotionQuery).matches)
  const motion = motionEnabled && !reducedMotion
  const [videoReady, setVideoReady] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  const footer = document.getElementById("bishop-footer")
  useEffect(() => {
    const preference = window.matchMedia(reducedMotionQuery)
    const sync = () => {
      setVideoReady(false)
      setReducedMotion(preference.matches)
    }
    preference.addEventListener("change", sync)
    return () => preference.removeEventListener("change", sync)
  }, [])
  useEffect(() => {
    if (ready && motion) void video.current?.play().catch(() => {})
    else video.current?.pause()
  }, [ready, motion])

  function toggleMotion() {
    const next = !motionEnabled
    setVideoReady(false)
    setMotionEnabled(next)
    try {
      localStorage.setItem(motionSetting, next ? "on" : "off")
    } catch {
      // The setting still works while the page is open.
    }
  }

  return <div className="bishop-landing" data-ready={ready} data-motion={ready && motion}>
    <section className="bishop-landing-hero" id="top" aria-label="Bishop Tattoo Studio">
      <BishopHeader />
      <div className="bishop-landing-stage">
        <div className="bishop-typefield" aria-hidden="true">
          {rows.map((line, i) => <div className="bishop-type-row" key={i}><div>
            {Array.from({ length: 8 }, (_, j) => <span key={j}>{line}</span>)}
          </div></div>)}
        </div>
        <figure className="bishop-landing-visual">
          <img src="/bishop-hero.jpg" width="1024" height="1024" alt="Monochrome close-up of a tattoo artist at work" fetchPriority="high" />
          {motion && <video ref={video} src="/bishop-hero.mp4" loop muted playsInline preload="metadata" aria-hidden="true"
            data-playing={videoReady} onPlaying={() => setVideoReady(true)} onError={() => setVideoReady(false)} />}
        </figure>
      </div>
      <div className="bishop-landing-caption">
        <p>Wear your story.</p>
        <a href="#studio" aria-label="Scroll to the studio">
          <svg width="36" height="16" viewBox="0 0 36 16" fill="none" aria-hidden="true"><path d="m2 2 16 11L34 2" stroke="currentColor" strokeWidth="1.8" /></svg>
        </a>
      </div>
    </section>
    <section className="bishop-landing-studio" id="studio">
      <p>Tattoo &amp; Piercing</p>
      <h2>Make your mark.</h2>
      <a href="/book/">Book appointment</a>
    </section>
    {ready && footer && createPortal(
      reducedMotion
        ? <p>Motion off · Reduced motion enabled on your device</p>
        : <button className="bishop-motion-toggle" type="button" onClick={toggleMotion} aria-pressed={motion} aria-label="Hero motion">
            Motion {motion ? "on" : "off"}
          </button>,
      footer,
    )}
  </div>
}
