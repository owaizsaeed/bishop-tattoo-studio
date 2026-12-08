import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { BishopReveal } from "@/components/ui/bishop-reveal"
import "./index.css"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BishopReveal />
  </StrictMode>,
)
