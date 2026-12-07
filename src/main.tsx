import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import SharedLibrary from "./SharedLibrary";
import "./styles.css";

const shared = window.location.pathname.match(/^\/shared(?:\/([^/]*))?\/?$/);
createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {shared ? <SharedLibrary token={shared[1] ?? ""} /> : <App />}
  </React.StrictMode>,
);

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const failed = () =>
      window.dispatchEvent(new CustomEvent("booxs-offline-error"));
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        const installing = registration.installing;
        installing?.addEventListener("statechange", () => {
          if (installing.state === "redundant" && !registration.active)
            failed();
        });
      })
      .catch(failed);
  });
}
