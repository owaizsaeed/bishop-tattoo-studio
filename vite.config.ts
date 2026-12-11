import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { HomeContent, OurStory } from "./src/components/ui/bishop-content"
import { BishopBooking } from "./src/components/ui/bishop-booking"
import photos from "./src/gallery-photos.json"

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "bishop-static-content",
      transformIndexHtml(html) {
        return html
          .replace("<!-- home-content -->", () => renderToStaticMarkup(createElement(HomeContent, { photos })))
          .replace("<!-- about-content -->", () => renderToStaticMarkup(createElement(OurStory)))
          .replace("<!-- booking-content -->", () => renderToStaticMarkup(createElement(BishopBooking)))
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL("./index.html", import.meta.url)),
        about: fileURLToPath(new URL("./about/index.html", import.meta.url)),
        book: fileURLToPath(new URL("./book/index.html", import.meta.url)),
      },
    },
  },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
})
