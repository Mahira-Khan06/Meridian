import React, { useState } from "react";
import "./forest.css";
import forestVideo from "../../assets/forest.mp4";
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
const colors = ["#ffffff", "#a8e6a1", "#5cd65c", "#2e7d32"];

const Forest = () => {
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
    <div className="forest-page">
      {/* Video Section */}
      <div className="forest-video-container video-container">
        <video
          className="forest-background-video"
          src={forestVideo}
          autoPlay
          loop
          muted
        />
        <div className="forest-video-overlay video-overlay">
          <h1 className="forest-hero-title">Forest</h1>
          <p className="forest-hero-tagline">
            Your hobbies grow like trees — explore them.
          </p>
        </div>
      </div>

      {/* Hobbies Section */}
      <section className="forest-hobbies-section">
        <h2 className="forest-hobbies-title">Unveil Your Hobbies</h2>
        <div className="forest-hobbies-grid">
          {hobbies.map((img, idx) => (
            <div key={idx} className="forest-hobby-circle">
              <img src={img} alt={`Hobby ${idx + 1}`} />
            </div>
          ))}
          <div className="forest-hobby-circle forest-add-circle">+</div>
        </div>
      </section>

      {/* Cosmic Section */}
      <section className="forest-cosmic-section">
        <div className="forest-left-panel">
          <h2>Make Your Own Constellation</h2>
          <p>Create stars and patterns that reflect your hobbies or thoughts.</p>
        </div>
        <div className="forest-right-panel">
          <div
            className="forest-notepad-panel"
            style={{ backgroundColor: noteColor }}
          >
            <textarea
              className="forest-notepad-input"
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
          <div className="forest-controls">
            <button onClick={toggleColor}>Change Card Color</button>
            <div className="forest-notepad-select">
              {notepads.map((np, idx) => (
                <img
                  key={idx}
                  src={np}
                  className={`forest-notepad-thumb ${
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

export default Forest;
