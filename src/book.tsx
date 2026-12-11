import { hydrateRoot } from "react-dom/client"
import { BishopBooking } from "./components/ui/bishop-booking"
import "./index.css"

hydrateRoot(document.getElementById("booking-root")!, <BishopBooking />)
