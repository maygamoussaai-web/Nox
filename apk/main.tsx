import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { NoxApp } from "@/components/nox/NoxApp";
import "@/styles.css";

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <NoxApp />
    </StrictMode>,
  );
}
