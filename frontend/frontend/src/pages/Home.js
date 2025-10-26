import React from "react";
import GalaxyBackground from "../components/background/Galaxy";
import Navbar from "../components/Navbar";
import "./home.css";

import img1 from "../assets/img1.png";
import img2 from "../assets/img2.png";
import img3 from "../assets/img3.png";
import img4 from "../assets/img4.png";
import img5 from "../assets/img5.png";
import img6 from "../assets/img6.png";
import img7 from "../assets/img7.png";
import img8 from "../assets/img8.png";

const Home = () => {
  const hobbies = [img1, img2, img3, img4, img5, img6, img7, img8];

  return (
    <div className="home-container">
      <GalaxyBackground />
      <Navbar />

      {/* Hero Section */}
      <section className="hero-section">
        <h1 className="hero-title">Nebula</h1>
        <p className="hero-tagline">Where your passions form constellations</p>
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
  );
};

export default Home;
