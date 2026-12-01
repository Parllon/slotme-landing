import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { Privacidade } from "../components/privacidade/Privacidade/Privacidade";
import "../styles/theme.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <Privacidade />
    </MotionConfig>
  </StrictMode>
);
