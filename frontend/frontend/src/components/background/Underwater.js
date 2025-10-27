import React, { useState } from "react";
import "./underwater.css";
import underwaterVideo from "../../assets/underwater.mp4";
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
const colors = ["#ffffff", "#00ffff", "#0099ff", "#006666"];

const Underwater = () => {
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
    <div className="underwater-page">
      {/* Video Section */}
      <div className="underwater-video-container video-container">
        <video
          className="underwater-background-video"
          src={underwaterVideo}
          autoPlay
          loop
          muted
        />
        <div className="underwater-video-overlay video-overlay">
          <h1 className="underwater-hero-title">Underwater</h1>
          <p className="underwater-hero-tagline">
            Dive into your hobbies like an ocean explorer.
          </p>
        </div>
      </div>

      {/* Hobbies Section */}
      <section className="underwater-hobbies-section">
        <h2 className="underwater-hobbies-title">Unveil Your Hobbies</h2>
        <div className="underwater-hobbies-grid">
          {hobbies.map((img, idx) => (
            <div key={idx} className="underwater-hobby-circle">
              <img src={img} alt={`Hobby ${idx + 1}`} />
            </div>
          ))}
          <div className="underwater-hobby-circle underwater-add-circle">+</div>
        </div>
      </section>

      {/* Cosmic Section */}
      <section className="underwater-cosmic-section">
        <div className="underwater-left-panel">
          <h2>Make Your Own Constellation</h2>
          <p>Create stars and patterns that reflect your hobbies or thoughts.</p>
        </div>
        <div className="underwater-right-panel">
          <div
            className="underwater-notepad-panel"
            style={{ backgroundColor: noteColor }}
          >
            <textarea
              className="underwater-notepad-input"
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
          <div className="underwater-controls">
            <button onClick={toggleColor}>Change Card Color</button>
            <div className="underwater-notepad-select">
              {notepads.map((np, idx) => (
                <img
                  key={idx}
                  src={np}
                  className={`underwater-notepad-thumb ${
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

export default Underwater;
