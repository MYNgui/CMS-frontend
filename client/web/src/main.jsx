import React from "react";
import ReactDOM from "react-dom/client";
import AppRouter from "@shared/paths/web/router"; // Import the router

ReactDOM.createRoot(document.getElementById("root")).render(
  //<React.StrictMode>
    <AppRouter />
  //</React.StrictMode>
);
