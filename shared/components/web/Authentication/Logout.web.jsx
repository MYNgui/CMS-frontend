import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Clear token or user data
    localStorage.removeItem("token");

    // Optional: Call logout API if needed
    // await fetch('/api/logout', { method: 'POST' });

    // Redirect to login or home
    navigate("/login");
  }, [navigate]);

  return null; // Nothing to render
};

export default Logout;
