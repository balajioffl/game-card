import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg fixed-top custom-navbar">
      <div className="container">

        {/* LOGO */}
        <Link className="navbar-brand brand-logo" to="/">
          💸 GameMoney
        </Link>

        {/* TOGGLER */}
        <button
          className="navbar-toggler text-white"
          type="button"
          onClick={() => setOpen(!open)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* MENU */}
        <div className={`collapse navbar-collapse ${open ? "show" : ""}`}>
          <ul className="navbar-nav mx-auto gap-lg-4">
            {["Home", "About", "Dashboard"].map((item) => (
              <li key={item} className="nav-item">
                <Link className="nav-link nav-anim" to={`/${item.toLowerCase()}`}>
                  {item}
                </Link>
              </li>
            ))}
          </ul>

          {/* RIGHT SIDE */}
          <ul className="navbar-nav ms-auto align-items-center gap-3">
            {!token ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link nav-anim" to="/login">
                    Login
                  </Link>
                </li>

                <li className="nav-item">
                  <Link className="btn btn-glow-nav px-4" to="/register">
                    Register
                  </Link>
                </li>
              </>
            ) : (
              <li className="nav-item dropdown">
                <span
                  className="nav-link dropdown-toggle nav-anim"
                  role="button"
                  data-bs-toggle="dropdown"
                >
                  My Account
                </span>

                <ul className="dropdown-menu dropdown-animate">
                  <li>
                    <Link className="dropdown-item" to="/profile">
                      Profile
                    </Link>
                  </li>
                  <li>
                    <span className="dropdown-item text-danger" onClick={handleLogout}>
                      Logout
                    </span>
                  </li>
                </ul>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
