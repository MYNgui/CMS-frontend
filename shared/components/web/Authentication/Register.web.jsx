import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../../css/web/Authentication/Authentication.web.styles.css";

function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    async function handleSubmit(event) {
        event.preventDefault();
        setMessage(""); // Clear any previous messages
    
        try {
          const response = await fetch(`http://${import.meta.env.VITE_CMS_BACKEND_URL}:5000/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password }),
          });
    
          const data = await response.json();
          if (response.ok) {
            setMessage("User registered successfully!");
            setTimeout(() => navigate("/login"), 2000); // Redirect after success
          } else {
            setMessage(data.message);
          }
        } catch (error) {
          setMessage("Server error. Please try again.");
        }
      }

  return ( 
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Register</h2>
        {message && <p className="message">{message}</p>}
        <input type="text" className="auth-input" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input type="email" className="auth-input" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" className="auth-input" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <button type="submit" className="auth-button">Register</button>
        <a href="/login" className="auth-link">Already have an account? Login</a>
      </form>
    </div>
  );
}

export default Register;
