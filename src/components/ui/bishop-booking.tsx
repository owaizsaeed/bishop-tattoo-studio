import { useEffect, useRef, useState, type FormEvent } from "react"
import { bishopInstagram, bishopWhatsApp } from "../../bishop-contact"
import { BishopHeader } from "./bishop-header"

const messageFields = [
  ["name", "Name"],
  ["idea", "Tattoo idea"],
  ["type", "Tattoo type"],
  ["placement", "Placement"],
  ["size", "Approximate size"],
  ["timing", "Preferred timing"],
  ["budget", "Budget"],
] as const

function getInquiry(form: HTMLFormElement) {
  for (const [name, message] of [
    ["name", "Enter your name."],
    ["idea", "Tell us a little about your tattoo idea."],
  ]) {
    const input = form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement
    input.setCustomValidity(input.value.trim() ? "" : message)
  }
  if (!form.reportValidity()) return

  const data = new FormData(form)
  const lines = messageFields.flatMap(([name, label]) => {
    const value = String(data.get(name) ?? "").trim()
    return value ? [label + " — " + value] : []
  })
  return ["Hi Bishop Tattoo Studio, I’d like to inquire about a tattoo.", "", ...lines].join("\n")
}

export function BishopBooking() {
  const form = useRef<HTMLFormElement>(null)
  const copyRequest = useRef(0)
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState("")
  const [manualCopy, setManualCopy] = useState("")

  useEffect(() => setReady(true), [])

  function handleInput(event: FormEvent<HTMLFormElement>) {
    const input = event.target
    if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement) input.setCustomValidity("")
    copyRequest.current += 1
    setStatus("")
    setManualCopy("")
  }

  function sendToWhatsApp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = getInquiry(event.currentTarget)
    if (message) window.open(bishopWhatsApp + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer")
  }

  async function copyInquiry() {
    if (!form.current) return
    const message = getInquiry(form.current)
    if (!message) return

    const request = ++copyRequest.current
    try {
      await navigator.clipboard.writeText(message)
      if (request !== copyRequest.current) return
      setManualCopy("")
      setStatus("Inquiry copied. Open Instagram, tap Message, and paste it into the DM.")
    } catch {
      if (request !== copyRequest.current) return
      setManualCopy(message)
      setStatus("Automatic copy is unavailable. Copy the inquiry below, then open Instagram and paste it into a DM.")
    }
  }

  return (
    <div className="bishop-landing">
      <BishopHeader currentPage="/book/" />
      <main className="bishop-content bishop-booking">
        <h1>Tattoo inquiry</h1>
        <form className="bishop-inquiry" ref={form} onSubmit={sendToWhatsApp} onInput={handleInput}>
          <p>Name and tattoo idea are required. You can attach reference photos in your chat.</p>
          <div className="bishop-inquiry-fields">
            <label>
              Name
              <input name="name" autoComplete="name" maxLength={80} required />
            </label>
            <label>
              Tattoo type
              <select name="type" defaultValue="">
                <option value="">Not sure yet</option>
                <option>New tattoo</option>
                <option>Cover-up</option>
                <option>Touch-up</option>
              </select>
            </label>
            <label className="bishop-inquiry-wide">
              Tattoo idea
              <textarea name="idea" rows={4} maxLength={600} required />
            </label>
            <label>
              Placement
              <input name="placement" maxLength={80} placeholder="Forearm, shoulder, or not sure yet" />
            </label>
            <label>
              Approximate size
              <input name="size" maxLength={60} placeholder="5 cm or palm-sized" />
            </label>
            <label>
              Preferred timing
              <input name="timing" maxLength={80} placeholder="This month or flexible" />
            </label>
            <label>
              Budget
              <input name="budget" maxLength={60} placeholder="Your range in ₹" />
            </label>
          </div>
          <button className="bishop-inquiry-primary" type="submit" disabled={!ready}>Continue to WhatsApp</button>
        </form>
        <section className="bishop-inquiry-instagram" aria-labelledby="inquiry-instagram-title">
          <h2 id="inquiry-instagram-title">Prefer Instagram?</h2>
          <p>Copy your inquiry first, then open Instagram, tap Message, and paste it into a DM.</p>
          <div className="bishop-inquiry-actions">
            <button type="button" onClick={copyInquiry} disabled={!ready}>1. Copy inquiry</button>
            <a href={bishopInstagram} target="_blank" rel="noopener noreferrer">2. Open Instagram</a>
          </div>
          <p role="status">{status}</p>
          {manualCopy && (
            <label className="bishop-manual-copy">
              Inquiry to copy
              <textarea readOnly rows={7} value={manualCopy} onFocus={(event) => event.currentTarget.select()} />
            </label>
          )}
        </section>
      </main>
    </div>
  )
}
