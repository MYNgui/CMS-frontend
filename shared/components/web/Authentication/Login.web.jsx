import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../../css/web/Authentication/Authentication.web.styles.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  async function handleLogin(event) {
    event.preventDefault();
    setMessage("");

    try {
      const response = await fetch(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/api/auth/validateLogin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (response.ok) {
        localStorage.setItem("token", data.token);
        navigate("/");
      } else {
        setMessage(data.message);
      }
    } catch (error) {
      setMessage("Server error. Please try again.");
      console.log(error);
    }
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleLogin}>
        <h2>Login</h2>
        {message && <p className="error">{message}</p>}
        <input type="email" className="auth-input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" className="auth-input" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="auth-button">Login</button>
        <a href="/forgot-password" className="auth-link">Forgot Password?</a>
        <a href="/register" className="auth-link">Create New Account</a>
      </form>
    </div>
  );
}

export default Login;
