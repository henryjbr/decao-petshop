import Home from "./home";
import { clock } from "./agenda";

export const dynamic = "force-dynamic";

export default function Page() {
  return <Home initialClock={clock()} />;
}
