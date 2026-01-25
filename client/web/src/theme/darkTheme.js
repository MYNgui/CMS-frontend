import { createTheme } from "@mui/material/styles";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#90caf9"
    },
    secondary: {
      main: "#ce93d8"
    },
    background: {
      default: "#0f172a",
      paper: "#1e293b"
    },
    text: {
      primary: "#f8fafc",
      secondary: "#cbd5f5"
    }
  },
  typography: {
    fontFamily: `"Inter", "Roboto", "Helvetica", "Arial", sans-serif`,
    h6: {
      fontWeight: 600
    },
    body1: {
      fontSize: 14
    }
  }
});

export default darkTheme;