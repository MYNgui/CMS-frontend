import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../css/Authentication/Authentication.web.styles.css";
import { useNotifyBar } from "../Common/NotifyBarContext.web";

function Login() {
  const [loginId, setLoginId] = useState(""); // username or email
  const [password, setPassword] = useState("");
  const [loginLocked, setLoginLocked] = useState(false); // 🔒 Lock after successful login
  const navigate = useNavigate();
  const { showNotifyBar } = useNotifyBar();

  async function handleLogin(event) {
    event.preventDefault();

    try {
      const response = await fetch(`${import.meta.env.VITE_CMS_BACKEND_URL}/api/auth/validateLogin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ loginId, password }),
      });

      const data = await response.json();
      if (response.ok) {
        setLoginLocked(true); // ✅ Lock inputs and link
        localStorage.setItem("token", data.token);

        showNotifyBar({
          message: "Login successful!",
          type: "success",
          duration: 3,
          countdownLabel: "Redirecting in",
          onClose: () => navigate("/"),
        });
      } else {
        showNotifyBar({
          message: data.message || "Login failed",
          type: "fail",
        });
      }
    } catch (error) {
      showNotifyBar({
        message: "Server error. Please try again.",
        type: "fail",
      });
      console.error(error);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleLogin}>
        <h2>Login</h2>

        <input
          type="text"
          className="auth-input"
          placeholder="Username or Email"
          value={loginId}
          onChange={(e) => setLoginId(e.target.value)}
          required
          disabled={loginLocked}
        />

        <input
          type="password"
          className="auth-input"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loginLocked}
        />

        <button
          type="submit"
          className="auth-button"
          disabled={loginLocked}
        >
          Login
        </button>

        {/* Disable link visually + functionally */}
        <a
          href={loginLocked ? undefined : "/forgot-password"}
          className={`auth-link ${loginLocked ? "disabled-link" : ""}`}
          onClick={(e) => loginLocked && e.preventDefault()}
          style={{
            pointerEvents: loginLocked ? "none" : "auto",
            opacity: loginLocked ? 0.5 : 1,
            textDecoration: loginLocked ? "none" : "underline",
          }}
        >
          Forgot Password?
        </a>
      </form>
    </div>
  );
}

export default Login;
