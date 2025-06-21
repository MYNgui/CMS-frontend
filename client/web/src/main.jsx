import React from "react";
import ReactDOM from "react-dom/client";
import AppRouter from "./pages/router"; // Import the router
import { NotifyBarProvider } from "./pages/Common/NotifyBarContext.web"

ReactDOM.createRoot(document.getElementById("root")).render(
  //<React.StrictMode>
  <NotifyBarProvider>
    <AppRouter />
  </NotifyBarProvider>
  //</React.StrictMode>
);
