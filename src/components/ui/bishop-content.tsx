import { BishopHeader } from "./bishop-header"
import { bishopInstagram, bishopWhatsApp } from "../../bishop-contact"

export interface GalleryPhoto {
  id: string
  alt: string
  largeWidth?: number
}

const address = "Opposite Aigiri Tiffins, above Reddy Pharma, AECS Layout – A Block, Singasandra, Bengaluru, Karnataka 560068"
const directions = "https://maps.app.goo.gl/1n2s9yui9qRYv5oB9"
const map = "https://maps.google.com/maps?output=embed&q=12.8843483,77.6493854&z=17"

const faq = [
  ["How do I book a tattoo in Singasandra?", "Call or message Bishop Tattoo Studio on WhatsApp with your design idea, reference images, preferred placement and approximate size. Let us know when you’d like to visit the studio in Bengaluru so we can check availability."],
  ["How much does a tattoo cost?", "The quote depends on the design’s size, detail and placement. Send your references and an approximate size or discuss the design in a consultation to get a quote for your tattoo."],
  ["Can I ask for a consultation before booking?", "Yes. Contact us to arrange a consultation. Bring a few references and tell us what you like about them. We can talk through the style, size and placement before you decide."],
  ["Does Bishop Tattoo Studio take walk-ins?", "Call or message before visiting to check same-day availability. Booking ahead gives us time to discuss your idea, especially for a larger or more detailed design."],
] as const

export function HomeContent({ photos }: { photos: GalleryPhoto[] }) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(([name, text]) => ({
      "@type": "Question",
      name,
      acceptedAnswer: { "@type": "Answer", text },
    })),
  }

  return (
    <>
      <section className="bishop-content" id="gallery" aria-labelledby="gallery-title">
        <h2 id="gallery-title">Tattoo gallery</h2>
        <ul className="bishop-gallery">
          {photos.map(({ id, alt, largeWidth = 960 }) => (
            <li key={id}>
              <a href={`/gallery/${id}-960.webp`}>
                <img
                  src={`/gallery/${id}-480.webp`}
                  srcSet={`/gallery/${id}-480.webp 480w, /gallery/${id}-960.webp ${largeWidth}w`}
                  sizes="(max-width: 640px) 48vw, (max-width: 1000px) 31vw, 24vw"
                  alt={alt}
                  loading="lazy"
                  decoding="async"
                  width="480"
                  height="600"
                />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section className="bishop-content" aria-labelledby="faq-title" id="faq">
        <h2 id="faq-title">Tattoo booking FAQ</h2>
        <div className="bishop-reading bishop-faq">
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c") }} />
      </section>
      <section className="bishop-content" aria-labelledby="design-title" id="tattoo-guide">
        <h2 id="design-title">Choosing a tattoo design and placement</h2>
        <div className="bishop-reading">
          <h3>Choose a style and size</h3>
          <p>Start with a subject, a mood or a style you like. Browse the <a href="/#gallery">tattoo gallery</a> and pick a few references. Tell your artist which details matter most so you can choose a size that gives them room.</p>
          <h3>Try the placement before you commit</h3>
          <p>Think about when you want the tattoo to be visible and how the design follows the body. Ask to see the stencil in place and look at it in a mirror while standing and moving. If you’re deciding between two placements, bring that question to your <a href="/#contact">consultation</a>.</p>
        </div>
      </section>
      <section className="bishop-content" aria-labelledby="aftercare-title" id="aftercare">
        <h2 id="aftercare-title">Tattoo healing and aftercare</h2>
        <div className="bishop-reading">
          <h3>While the tattoo heals</h3>
          <p>Follow your artist’s dressing and washing instructions. Wash your hands before touching the area, clean it gently, and let flakes or scabs come away on their own. Avoid swimming, soaking and direct sun while the skin heals.</p>
          <h3>Protect it once healed</h3>
          <p>Use broad-spectrum, water-resistant SPF 30 or higher on healed tattooed skin when it’s exposed to sunlight. Seek prompt medical care if redness spreads, pain worsens, or you notice pus or fever.</p>
          <p><a href="https://www.aad.org/public/everyday-care/skin-care-basics/tattoos">Tattoo skin care from the American Academy of Dermatology</a></p>
        </div>
      </section>
      <section className="bishop-content bishop-contact" aria-labelledby="contact-title" id="contact">
        <div>
          <h2 id="contact-title">Visit Bishop Tattoo Studio</h2>
          <address>{address}</address>
          <div className="bishop-contact-actions">
            <a href={bishopWhatsApp}>WhatsApp</a>
            <a href="tel:+919741425690">Call Now</a>
            <a href={bishopInstagram}>Instagram</a>
            <a href={directions}>Get directions</a>
          </div>
        </div>
        <iframe src={map} title="Map of Bishop Tattoo Studio in Singasandra, Bengaluru" width="640" height="360" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      </section>
    </>
  )
}

export function OurStory() {
  return (
    <div className="bishop-landing">
      <BishopHeader currentPage="/about/" />
      <main className="bishop-content bishop-story">
        <h1>Our Story</h1>
        <div className="bishop-reading">
          <p>Bishop Tattoo Studio is a tattoo and piercing studio in Singasandra, Bengaluru. We see tattooing as a way to tell a personal story through art. You’re welcome to come in with a design in mind or start with an idea you’d like to explore.</p>
          <p>Our work ranges from black-and-grey pieces to bold colour designs. We take care with each design and treat hygiene and professionalism as part of the experience, whether you’re planning your first tattoo or adding to a collection.</p>
          <p>See <a href="/#gallery">tattoos by the studio’s artists</a>, read our <a href="/#tattoo-guide">design and placement guide</a>, or <a href="/#contact">get in touch to plan a visit</a>.</p>
        </div>
      </main>
    </div>
  )
}
