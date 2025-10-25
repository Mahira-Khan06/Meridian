import React, { useEffect } from "react";
import "./galaxy.css";
import galaxyVideo from "../../assets/Galaxy1.mp4";

const GalaxyBackground = () => {
  // Create multiple stars dynamically
  useEffect(() => {
    const starContainer = document.getElementById("stars");
    for (let i = 0; i < 100; i++) {
      const star = document.createElement("div");
      const size = Math.random() * 3 + 1; // 1px to 4px
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.animationDuration = `${Math.random() * 5 + 3}s`;
      star.className = "star";
      starContainer.appendChild(star);
    }
  }, []);

  return (
    <div className="galaxy-container">
      <video autoPlay loop muted className="galaxy-video">
        <source src={galaxyVideo} type="video/mp4" />
      </video>

      <div id="stars"></div>

      <div className="central-text">
        Your hobbies are galaxies,<br />explore them
      </div>
    </div>
  );
};

export default GalaxyBackground;
