import React, { useState } from "react";
import { Link } from "react-router-dom";
import "./Navbar.css";

const Navbar = ({ onThemeChange }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [themeMenu, setThemeMenu] = useState(false);

  const toggleMenu = () => setMenuOpen(!menuOpen);
  const toggleThemeMenu = () => setThemeMenu(!themeMenu);

  const handleThemeSelect = (theme) => {
    if (typeof onThemeChange === "function") {
      onThemeChange(theme); // change background/theme globally
    }
    setThemeMenu(false); // close dropdown
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <h2 className="logo">Nebula</h2>
      </div>

      <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
        <Link to="/">Home</Link>
        <Link to="/journal">Journal</Link>
        <Link to="/vault">Vault</Link>
        <Link to="/login">Login / Sign Up</Link>
        <Link to="/dashboard">Dashboard</Link>

        <div className="theme-toggle">
          <button onClick={toggleThemeMenu} className="theme-btn">
            Themes ▾
          </button>
          {themeMenu && (
            <div className="theme-menu">
              <div onClick={() => handleThemeSelect("galaxy")}>Galaxy</div>
              <div onClick={() => handleThemeSelect("forest")}>Forest</div>
              <div onClick={() => handleThemeSelect("underwater")}>Underwater</div>
              <div onClick={() => handleThemeSelect("desert")}>Desert</div>
            </div>
          )}
        </div>
      </div>

      <div className="hamburger" onClick={toggleMenu}>
        <span></span>
        <span></span>
        <span></span>
      </div>
    </nav>
  );
};

export default Navbar;
