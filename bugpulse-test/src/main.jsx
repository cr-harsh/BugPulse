import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import BugPulse from "@bugpulse/sdk";

BugPulse.init({
  apiKey: "bp_live_c63cfcfcff52931f6d7a1f16698a576a68ab31c55108e148",
  environment: "production",
  endpoint: "http://localhost:5000/api/events",
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
