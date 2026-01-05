import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import AOS from "aos";
import { FaGamepad, FaWallet, FaRocket } from "react-icons/fa";
import "./HomePage.css";

function HomePage() {
  const navigate = useNavigate();

  useEffect(() => {
    AOS.init({ duration: 1200, once: true });
  }, []);

  return (
    <div className="homepage">
      <Navbar />

      {/* HERO SECTION */}
      <section className="hero-section d-flex align-items-center">
        <div className="overlay"></div>

        <div className="container text-center hero-content" data-aos="fade-up">
          <h1 className="hero-title">
            Win Big. <span>Play Smart.</span>
          </h1>

          <p className="hero-subtitle">
            Track your game money, chase massive wins, and dominate the board.
          </p>

          <div className="d-flex justify-content-center gap-4 mt-4">
            <button
              className="btn btn-lg btn-glow"
              onClick={() => navigate("/play")}
            >
              Start Playing 🚀
            </button>

            <button
              className="btn btn-lg btn-outline-light"
              onClick={() => navigate("/wallet")}
            >
              View Wallet 💰
            </button>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="container py-5">
        <div className="row text-center g-4">
          <div className="col-md-4" data-aos="fade-up">
            <div className="feature-card">
              <FaGamepad className="feature-icon" />
              <h4>Smart Gameplay</h4>
              <p>Play with confidence using real-time tracking.</p>
            </div>
          </div>

          <div className="col-md-4" data-aos="fade-up" data-aos-delay="150">
            <div className="feature-card">
              <FaWallet className="feature-icon" />
              <h4>Secure Wallet</h4>
              <p>Your game money is protected and transparent.</p>
            </div>
          </div>

          <div className="col-md-4" data-aos="fade-up" data-aos-delay="300">
            <div className="feature-card">
              <FaRocket className="feature-icon" />
              <h4>Instant Wins</h4>
              <p>Fast results, smooth experience, no delays.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section text-center text-white">
        <div className="container" data-aos="zoom-in">
          <h2 className="mb-3">Ready to Chase the Money?</h2>
          <p className="mb-4">
            Join now and experience next-level gaming excitement.
          </p>
          <button
            className="btn btn-lg btn-success px-5"
            onClick={() => navigate("/register")}
          >
            Join Now 💸
          </button>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
