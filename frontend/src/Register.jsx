import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import AOS from "aos";
import { FaEnvelope, FaKey, FaLock } from "react-icons/fa";
import "./Register.css";

function RegisterPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    AOS.init({ duration: 1000, once: true });
  }, []);

  const isValidEmail = (email) =>
    /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(email);

  const handleSendOtp = async () => {
    setMessage("");

    if (!isValidEmail(email)) {
      setMessage("Please enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(
        "http://127.0.0.1:8000/api/accounts/send-email-otp/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setOtpSent(true);
        setMessage("OTP sent to your email 📩");
      } else {
        setMessage(data.error || "Failed to send OTP");
      }
    } catch {
      setMessage("Server error while sending OTP");
    }
    setLoading(false);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!otpSent) return setMessage("Please send OTP first");
    if (otp.length !== 6) return setMessage("OTP must be 6 digits");
    if (password.length < 6) return setMessage("Password must be 6+ characters");
    if (password !== confirmPassword) return setMessage("Passwords do not match");

    setLoading(true);
    try {
      const res = await fetch(
        "http://127.0.0.1:8000/api/accounts/register/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, password }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        navigate("/login");
      } else {
        setMessage(data.error || "Registration failed");
      }
    } catch {
      setMessage("Server error during registration");
    }
    setLoading(false);
  };

  return (
    <div className="register-page">
      <Navbar />
      <div className="register-overlay"></div>

      <div className="container register-wrapper">
        <div className="register-card" data-aos="zoom-in">
          <h3 className="text-center brand-text mb-2">
            Create Account 💸
          </h3>
          <p className="text-center text-muted mb-4">
            Join the game and start winning
          </p>

          {message && (
            <div className="alert alert-info text-center py-2">
              {message}
            </div>
          )}

          <form onSubmit={handleRegister}>
            {/* EMAIL */}
            <div className="input-group mb-3">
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

            {/* OTP */}
            <div className="input-group mb-3">
              <span className="input-group-text">
                <FaKey />
              </span>
              <input
                type="text"
                className="form-control"
                placeholder="Enter OTP"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-otp"
                onClick={handleSendOtp}
                disabled={loading}
              >
                {otpSent ? "OTP Sent" : "Send OTP"}
              </button>
            </div>

            {/* PASSWORD */}
            <div className="input-group mb-3">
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

            {/* CONFIRM */}
            <div className="input-group mb-4">
              <span className="input-group-text">
                <FaLock />
              </span>
              <input
                type="password"
                className="form-control"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-glow-register w-100"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Register 🚀"}
            </button>
          </form>

          <div className="text-center mt-4">
            <span className="text-muted">Already registered?</span>{" "}
            <span className="login-link" onClick={() => navigate("/login")}>
              Login
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
