import React from "react";
import ReactDOM from "react-dom/client";
import AppRouter from "./pages/router"; // Import the router
import { NotifyBarProvider } from "./pages/Common/NotifyBarContext.web";
import { ThemeContextProvider } from "./context/ThemeContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  //<React.StrictMode>
  <ThemeContextProvider>
    <NotifyBarProvider>
      <AppRouter />
    </NotifyBarProvider>
  </ThemeContextProvider>
  //</React.StrictMode>
);
