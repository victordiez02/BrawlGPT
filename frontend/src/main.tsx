import { createRoot } from "react-dom/client";
import "@fontsource-variable/figtree";
import "@fontsource/lilita-one/400.css";
import App from "./App";
import "./i18n";
import "./index.css";
import { wakeBackend } from "./lib/api";

wakeBackend();
createRoot(document.getElementById("root")!).render(<App />);
