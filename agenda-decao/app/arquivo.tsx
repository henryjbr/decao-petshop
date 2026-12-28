import { createRoot } from "react-dom/client";
import { clock } from "./agenda";
import { fileAgenda } from "./agenda-arquivo";
import Home from "./home";

createRoot(document.getElementById("app")!).render(<Home initialClock={clock()} fileAgenda={fileAgenda} />);
