import { useEffect, useRef, useState } from "react"

const links = [
  { label: "Artists", title: "The artists", note: "Artist profiles are not part of this preview yet." },
  { label: "Book appointment", title: "Book an appointment", note: "Booking is not connected in this local preview." },
  { label: "Gallery", title: "The gallery", note: "The hero imagery is editorial, not a Bishop portfolio piece." },
  { label: "Our story", title: "Bishop Tattoo Studio", note: "Tattoo & piercing." },
  { label: "Contact", title: "Contact the studio", note: "Contact details are not connected in this local preview." },
] as const
const rows = ["WEAR YOUR STORY.", "MAKE YOUR MARK.", "WEAR YOUR STORY.", "MAKE YOUR MARK."]

export function BishopHome({ ready }: { ready: boolean }) {
  const [motion, setMotion] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  const [videoReady, setVideoReady] = useState(false)
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setMotion(!preference.matches)
    preference.addEventListener("change", sync)
    return () => preference.removeEventListener("change", sync)
  }, [])
  useEffect(() => {
    if (ready && motion) void video.current?.play().catch(() => {})
    else video.current?.pause()
  }, [ready, motion])
  const [active, setActive] = useState<number | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (active !== null && dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [active])
  const selected = active === null ? undefined : links[active]
  return <div className="bishop-landing" data-ready={ready} data-motion={motion}>
    <section className="bishop-landing-hero" id="top" aria-label="Bishop Tattoo Studio">
      <header className="bishop-landing-header">
        <a href="#top" className="bishop-landing-brand" aria-label="Bishop Tattoo Studio home">BISHOP</a>
        <nav className="bishop-landing-nav" aria-label="Main">
          {links.map(({ label }, i) => <button key={label} onClick={() => setActive(i)}>{label}</button>)}
        </nav>
      </header>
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
        <button className="bishop-motion-toggle" type="button" onClick={() => {setVideoReady(false); setMotion(!motion)}}>
          {motion ? "Pause motion" : "Play motion"}
        </button>
        <a href="#studio" aria-label="Scroll to the studio">
          <svg width="36" height="16" viewBox="0 0 36 16" fill="none" aria-hidden="true"><path d="m2 2 16 11L34 2" stroke="currentColor" strokeWidth="1.8" /></svg>
        </a>
      </div>
    </section>
    <section className="bishop-landing-studio" id="studio">
      <p>Tattoo &amp; Piercing</p>
      <h2>Make your mark.</h2>
      <button onClick={() => setActive(1)}>Book appointment</button>
    </section>
    <dialog ref={dialog} className="bishop-landing-dialog" onClose={() => setActive(null)} aria-labelledby="bishop-dialog-title">
      {selected && <><h2 id="bishop-dialog-title">{selected.title}</h2><p>{selected.note}</p></>}
      <form method="dialog"><button>Close</button></form>
    </dialog>
  </div>
}
