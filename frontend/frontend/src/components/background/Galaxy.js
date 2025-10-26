import React, { useState } from "react";
import "./galaxy.css";
import galaxyVideo from "../../assets/Galaxy1.mp4";
import Navbar from "../Navbar";
import N1 from "../../assets/N1.png";
import N2 from "../../assets/N2.png";
import N3 from "../../assets/N3.png";
import N4 from "../../assets/N4.png";
import img1 from "../../assets/img1.png";
import img2 from "../../assets/img2.png";
import img3 from "../../assets/img3.png";
import img4 from "../../assets/img4.png";
import img5 from "../../assets/img5.png";
import img6 from "../../assets/img6.png";
import img7 from "../../assets/img7.png";
import img8 from "../../assets/img8.png";

const hobbies = [img1, img2, img3, img4, img5, img6, img7, img8];
const notepads = [N1, N2, N3, N4];
const colors = ["#ffffff", "#fffb00", "#00ffea", "#ff00ff"];

const Galaxy = ({ onThemeChange }) => {
  const [selectedNotepad, setSelectedNotepad] = useState(N1);
  const [noteColor, setNoteColor] = useState(colors[0]);
  const [notes, setNotes] = useState({ N1: "", N2: "", N3: "", N4: "" });

  const handleNoteChange = (e, note) => {
    setNotes({ ...notes, [note]: e.target.value });
  };

  const toggleColor = () => {
    const currentIndex = colors.indexOf(noteColor);
    const nextIndex = (currentIndex + 1) % colors.length;
    setNoteColor(colors[nextIndex]);
  };

  return (
    <div className="galaxy-page">
      <Navbar onThemeChange={onThemeChange} />

      {/* Video Section */}
      <div className="video-container">
        <video
          className="background-video"
          src={galaxyVideo}
          autoPlay
          loop
          muted
        />
        <div className="overlay-text">
          <h1 className="hero-title">Nebula</h1>
          <p className="hero-tagline">Your hobbies are galaxies — explore them one by one.</p>
        </div>
      </div>

      {/* Hobbies Section */}
      <section className="hobbies-section">
        <h2 className="hobbies-title">Unveil Your Hobbies</h2>
        <div className="hobbies-grid">
          {hobbies.map((img, idx) => (
            <div key={idx} className="hobby-circle">
              <img src={img} alt={`Hobby ${idx + 1}`} />
            </div>
          ))}
          <div className="hobby-circle add-circle">+</div>
        </div>
      </section>

      {/* Cosmic Section */}
      <section className="cosmic-section">
        <div className="left-panel">
          <h2>Make Your Own Constellation</h2>
          <p>Create stars and patterns that reflect your hobbies or thoughts.</p>
        </div>
        <div className="right-panel">
          <div
            className="notepad-panel"
            style={{ backgroundColor: noteColor }}
          >
            <textarea
              className="notepad-input"
              value={notes[`N${notepads.indexOf(selectedNotepad) + 1}`]}
              onChange={(e) =>
                handleNoteChange(
                  e,
                  `N${notepads.indexOf(selectedNotepad) + 1}`
                )
              }
              placeholder="Write your thoughts here..."
            ></textarea>
          </div>
          <div className="controls">
            <button onClick={toggleColor}>Change Card Color</button>
            <div className="notepad-select">
              {notepads.map((np, idx) => (
                <img
                  key={idx}
                  src={np}
                  className={`notepad-thumb ${
                    selectedNotepad === np ? "selected" : ""
                  }`}
                  onClick={() => setSelectedNotepad(np)}
                  alt={`Notepad ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Galaxy;
