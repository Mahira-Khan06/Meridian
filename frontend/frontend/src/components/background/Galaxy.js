import React, { useEffect } from "react";
import "./galaxy.css";
import galaxyVideo from "../../assets/Galaxy1.mp4";
import N1 from "../../assets/N1.png";
import Navbar from "../Navbar";
import img1 from "../../assets/img1.png";
import img2 from "../../assets/img2.png";
import img3 from "../../assets/img3.png";
import img4 from "../../assets/img4.png";
import img5 from "../../assets/img5.png";
import img6 from "../../assets/img6.png";
import img7 from "../../assets/img7.png";
import img8 from "../../assets/img8.png";

const Galaxy = () => {
  const hobbies = [img1, img2, img3, img4, img5, img6, img7, img8];

  useEffect(() => {
    const starContainer = document.getElementById("stars");
    if (!starContainer) return;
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

  return (
    <div className="galaxy-page">
      {/* Double background videos */}
      <div className="video-wrapper">
        <video autoPlay loop muted playsInline className="galaxy-video">
          <source src={galaxyVideo} type="video/mp4" />
        </video>
        <video autoPlay loop muted playsInline className="galaxy-video second-video">
          <source src={galaxyVideo} type="video/mp4" />
        </video>
      </div>

      <div className="fog-layer"></div>
      <div id="stars"></div>

      <Navbar />

      {/* Hero */}
      <section className="hero-section">
        <h1 className="hero-title">Nebula</h1>
        <p className="hero-tagline">Your hobbies are galaxies — explore them one by one.</p>
      </section>

      {/* Hobbies */}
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

      {/* Journal / Notepad Section */}
      <section className="journal-section">
        <div className="journal-text">
          <h2>Capture your cosmic thoughts</h2>
          <p>Let your mind wander among the stars — your story is part of the universe.</p>
        </div>
        <div className="journal-image">
          <img src={N1} alt="Notepad" />
        </div>
      </section>
    </div>
  );
};

export default Galaxy;
