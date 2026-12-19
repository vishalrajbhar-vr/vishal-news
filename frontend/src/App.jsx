import { useLocation } from "react-router-dom";

import WebRoutes from "./routes/WebRoutes";

function App() {
  const location = useLocation();

  // 404 ROUTE CHECK

  const pathname = location.pathname;

  const isKnownRoute =
    pathname === "/" ||
    pathname === "/news" ||
    pathname === "/about" ||
    pathname === "/contact" ||
    pathname.startsWith("/news/");

  const is404Page = !isKnownRoute;

  // 404 PAGE PAR LOADER NAHI DIKHANA

  if (is404Page) {
    return <WebRoutes />;
  }

  return <WebRoutes />;
}

export default App;
