import { useEffect, useRef, useState } from "react"
import { BishopHome } from './bishop-home'
import sealImage from "@/assets/bishop-seal.png"
import { bishopLetters, wordmarkSpace } from "./bishop-lettering"
import { createBishopRenderer, revealDuration, type InkFrame } from "./bishop-renderer"

type Scene = "wordmark" | "revealing" | "seal" | "draining" | "home"
const reduceMotion = "(prefers-reduced-motion: reduce)"
const drainDuration = 1220

export function BishopReveal() {
  const [fallback, setFallback] = useState(false)
  const [scene, setScene] = useState<Scene>(() =>
    window.matchMedia(reduceMotion).matches ? "home" : "wordmark",
  )
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const home = useRef<HTMLElement>(null)
  const skip = useRef<HTMLButtonElement>(null)
  const transferFocus = useRef(false)
  const active = scene !== "home"

  function finishIntro() {
    transferFocus.current ||= document.activeElement === skip.current
    setScene("home")
  }

  useEffect(() => {
    if (!active) {
      if (transferFocus.current) home.current?.focus({ preventScroll: true })
      return
    }
    const surface = canvas.current
    const logo = image.current
    if (!surface || !logo) return
    const preference = window.matchMedia(reduceMotion)
    let renderer: ReturnType<typeof createBishopRenderer>
    let raf = 0
    let phaseTimer = 0
    let held = false
    let started = false
    let frame: InkFrame = { pull: 0, time: 0 }

    const draw = (next: InkFrame) => {
      frame = next
      renderer?.draw(frame)
    }
    const animate = (duration: number, step: (progress: number) => void, done: () => void) => {
      const start = performance.now()
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration)
        step(progress)
        if (progress < 1) raf = requestAnimationFrame(tick)
        else done()
      }
      raf = requestAnimationFrame(tick)
    }
    const holdSeal = () => {
      setScene("seal")
      phaseTimer = window.setTimeout(() => {
        if (!renderer) {
          setScene("draining")
          phaseTimer = window.setTimeout(finishIntro, drainDuration)
          return
        }
        const exitFrame = (progress: number): InkFrame => ({
          pull: 0,
          time: 2.05 - 1.32 * Math.min(1, progress / 0.78),
          drain: progress,
        })
        draw(exitFrame(0))
        setScene("draining")
        animate(drainDuration, (progress) => draw(exitFrame(progress)), finishIntro)
      }, 410)
    }
    const launch = () => {
      if (started || !held || !logo.complete) return
      if (preference.matches || !logo.naturalWidth) { finishIntro(); return }
      started = true
      renderer = createBishopRenderer(surface, logo)
      if (!renderer) {
        setFallback(true)
        setScene("revealing")
        phaseTimer = window.setTimeout(holdSeal, 1040)
        return
      }
      draw({ pull: 0, time: 0 })
      setScene("revealing")
      animate(revealDuration, (progress) => draw({ pull: 0, time: progress * revealDuration / 1000 }), holdSeal)
    }

    const hold = window.setTimeout(() => { held = true; launch() }, 620)
    const deadline = window.setTimeout(() => { if (!started) finishIntro() }, 1550)
    const resize = new ResizeObserver(() => renderer?.draw(frame))
    if (stage.current) resize.observe(stage.current)
    logo.addEventListener("load", launch)
    logo.addEventListener("error", finishIntro)
    surface.addEventListener("webglcontextlost", finishIntro)
    preference.addEventListener("change", finishIntro)
    return () => {
      window.clearTimeout(hold)
      window.clearTimeout(deadline)
      window.clearTimeout(phaseTimer)
      cancelAnimationFrame(raf)
      resize.disconnect()
      logo.removeEventListener("load", launch)
      logo.removeEventListener("error", finishIntro)
      surface.removeEventListener("webglcontextlost", finishIntro)
      preference.removeEventListener("change", finishIntro)
      renderer?.dispose()
    }
  }, [active])

  const { width, height, baseline } = wordmarkSpace
  return (
    <>
      <main ref={home} className="bishop-home" tabIndex={-1} aria-hidden={active}>
        <BishopHome ready={!active} />
      </main>
      {active && <div className="bishop-hero" aria-label="Studio intro">
        <div className="bishop-stage" ref={stage} data-scene={scene} data-fallback={fallback}>
          <svg aria-hidden="true" className="bishop-wordmark"
            viewBox={[-width / 2, -height / 2, width, height].join(" ")}>
            {bishopLetters.map(({ path, x }) => (
              <path key={x} d={path} transform={"translate(" + x + " " + -baseline + ")"} fillRule="evenodd" />
            ))}
          </svg>
          <canvas aria-hidden="true" className="bishop-canvas" ref={canvas} />
          <div className="bishop-seal">
            <img ref={image} src={sealImage} alt="Bishop Tattoo Studio, Tattoo & Piercing" width="1390" height="1132" />
          </div>
          <div className="bishop-controls" data-scene={scene}>
            <button ref={skip} onClick={finishIntro}>Skip intro</button>
          </div>
        </div>
      </div>}
    </>
  )
}
