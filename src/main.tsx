import React from "react";
import ReactDOM from "react-dom/client";
import RouterApp from "./router/RouterApp";
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ThemeProvider>
      <RouterApp />
    </ThemeProvider>
  </React.StrictMode>
);