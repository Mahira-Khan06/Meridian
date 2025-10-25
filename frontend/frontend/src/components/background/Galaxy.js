import React, { useEffect } from "react";
import "./galaxy.css";
import galaxyVideo from "../../assets/Galaxy1.mp4";

const GalaxyBackground = () => {
  useEffect(() => {
    const starContainer = document.getElementById("stars");
    for (let i = 0; i < 120; i++) {
      const star = document.createElement("div");
      const size = Math.random() * 2 + 1; // smaller stars for realism
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.animationDuration = `${Math.random() * 5 + 3}s`;
      star.style.animationDelay = `${Math.random() * 5}s`;
      star.className = "star";
      starContainer.appendChild(star);
    }
  }, []);

  return (
    <div className="galaxy-container">
      {/* BACKGROUND VIDEO */}
      <video autoPlay loop muted playsInline className="galaxy-video">
        <source src={galaxyVideo} type="video/mp4" />
      </video>

      {/* FOG / GLOW LAYER */}
      <div className="fog-layer"></div>

      {/* STARS */}
      <div id="stars"></div>

      {/* TEXT */}
      <div className="central-text">
        Your hobbies are galaxies,
        <br />explore them
        <p className="sub-text">Let your curiosity orbit endlessly ✨</p>
      </div>
    </div>
  );
};

export default GalaxyBackground;
