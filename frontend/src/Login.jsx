import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import AOS from "aos";
import { FaEnvelope, FaLock } from "react-icons/fa";
import "./Login.css";

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("All fields are required");
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/accounts/login/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.access);
        navigate("/");
      } else {
        setError(data.error || "Invalid credentials");
      }
    } catch {
      setError("Server error. Try again later.");
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <Navbar />

      <div className="login-overlay"></div>

      <div className="container login-wrapper">
        <div
          className="login-card"
          data-aos="zoom-in"
        >
          <h3 className="text-center mb-3 brand-text">
            Welcome Back 💸
          </h3>
          <p className="text-center text-muted mb-4">
            Login to continue winning
          </p>

          {error && (
            <div className="alert alert-danger py-2 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            {/* EMAIL */}
            <div className="form-group mb-3 input-group">
              <span className="input-group-text">
                <FaEnvelope />
              </span>
              <input
                type="email"
                className="form-control"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* PASSWORD */}
            <div className="form-group mb-4 input-group">
              <span className="input-group-text">
                <FaLock />
              </span>
              <input
                type="password"
                className="form-control"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* BUTTON */}
            <button
              type="submit"
              className="btn btn-glow-login w-100"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login 🚀"}
            </button>
          </form>

          <div className="text-center mt-4">
            <span className="text-muted">No account?</span>{" "}
            <span
              className="register-link"
              onClick={() => navigate("/register")}
            >
              Register
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
