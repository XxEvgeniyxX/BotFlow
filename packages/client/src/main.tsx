import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { ModalWindow, Notification } from "@/features";

import App from "./App.js";

createRoot(document.getElementById("root")!).render(
  //<StrictMode>
  <div>
    <App />
    <Notification />
    <ModalWindow />
    <div id="modal-window"></div>
  </div>,
  //</StrictMode>
);
