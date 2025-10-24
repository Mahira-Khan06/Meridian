import React from "react";
import GalaxyBackground from "../components/background/Galaxy";
import { Link } from "react-router-dom";
import "./home.css";

const Home = () => {
  return (
    <div className="home-container">
      <GalaxyBackground />

      <nav className="home-navbar">
        <h2 className="home-logo">🌌 Nebula</h2>
        <div className="home-nav-links">
          <Link to="/login">Login</Link>
          <Link to="/signup">Signup</Link>
        </div>
      </nav>

      <div className="home-content">
        <h1 className="home-heading">Nebula — Unveil Your Inner Self</h1>
        <p className="home-subheading">
          Explore your hidden world, one hobby at a time
        </p>
      </div>
    </div>
  );
};

export default Home;
