import React from "react";
import "../../../css/web/Authentication/Authentication.web.styles.css";

function ForgotPassword({ onReset }) {
  function handleSubmit(event) {
    event.preventDefault();
    const email = event.target.email.value;
    onReset(email);
  }

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Forgot Password</h2>
        <input type="email" name="email" className="auth-input" placeholder="Enter your email" required />
        <button type="submit" className="auth-button">Reset Password</button>
        <a href="/login" className="auth-link">Back to Login</a>
      </form>
    </div>
  );
}

export default ForgotPassword;
