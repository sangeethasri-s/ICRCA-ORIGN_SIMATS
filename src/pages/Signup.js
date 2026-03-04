import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../styles/signup.css";

export default function Signup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        throw new Error("Signup failed");
      }

      navigate("/login");
    } catch (err) {
      console.error("Signup failed");
    }
  };

  return (
    <div className="signup-wrapper">

      {/* LEFT SIDE IMAGE PANEL */}
      <div className="signup-left">
  <div className="welcome-text">
    <h1>Welcome to ICRCA!</h1>
    <p className="typing-text">
      Insurance Comparison, Recommendation & Claim Assistant
    </p>
  </div>
</div>

      {/* RIGHT SIDE FORM */}
      <div className="signup-right">
        <form onSubmit={handleSignup}>
          <h2>Create Account</h2>
          <p>Register with E-mail</p>

          <input
            type="text"
            placeholder="Name"
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Enter E-mail"
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Sign Up</button>

          <div className="login-link">
            Already have an account?{" "}
            <span onClick={() => navigate("/login")}>Login</span>
          </div>
        </form>
      </div>

    </div>
  );
}