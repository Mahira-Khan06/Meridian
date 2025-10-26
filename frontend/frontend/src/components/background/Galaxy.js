import React, { useEffect } from "react";
import "./galaxy.css";
import Navbar from "../Navbar";
import galaxyVideo from "../../assets/Galaxy1.mp4";

import img1 from "../../assets/img1.png";
import img2 from "../../assets/img2.png";
import img3 from "../../assets/img3.png";
import img4 from "../../assets/img4.png";
import img5 from "../../assets/img5.png";
import img6 from "../../assets/img6.png";
import img7 from "../../assets/img7.png";
import img8 from "../../assets/img8.png";

const GalaxyBackground = () => {
  useEffect(() => {
    const starContainer = document.getElementById("stars");
    if (!starContainer) return;
    starContainer.innerHTML = "";

    for (let i = 0; i < 120; i++) {
      const star = document.createElement("div");
      const size = Math.random() * 2 + 1;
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

  const hobbies = [img1, img2, img3, img4, img5, img6, img7, img8];

  return (
    <div className="galaxy-container">
      {/* Background */}
      <video autoPlay loop muted playsInline className="galaxy-video">
        <source src={galaxyVideo} type="video/mp4" />
      </video>
      <div className="fog-layer"></div>
      <div id="stars"></div>

      {/* Foreground content */}
      <div className="galaxy-content">
        <Navbar />

        {/* Hero Section */}
        <section className="hero-section">
          <h1 className="hero-title">Nebula</h1>
          <p className="hero-tagline">
            Your hobbies are galaxies — explore them one by one ✨
          </p>
        </section>

        {/* Hobbies Section */}
        <section className="hobbies-section">
          <h2 className="hobbies-title">Unveil Your Hobbies</h2>
          <div className="hobbies-grid">
            {hobbies.map((img, index) => (
              <div key={index} className="hobby-circle">
                <img src={img} alt={`Hobby ${index + 1}`} />
              </div>
            ))}
            <div className="hobby-circle add-circle">+</div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default GalaxyBackground;
