import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/winterTheme.css";
import "./utils/uiTheme";
import "./i18n";
import App from "./App.tsx";
import { installFeatureTracking } from "./services/featureAnalytics";

installFeatureTracking();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);