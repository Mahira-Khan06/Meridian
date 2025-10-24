import React, { useEffect } from "react";

const Background = ({ theme = "galaxy" }) => {
  useEffect(() => {
    // Dynamically import CSS for the selected theme
    import(`./${theme}.css`)
      .then(() => console.log(`${theme} theme loaded`))
      .catch(() => console.error(`Failed to load ${theme} theme`));
  }, [theme]);

  return (
    <div className={`background ${theme}`}>
      {theme === "galaxy" && (
        <>
          <div className="stars"></div>
          <div className="stars2"></div>
          <div className="shootingStars"></div>
        </>
      )}
      {theme === "underwater" && (
        <>
          <div className="bubbles"></div>
          <div className="fish"></div>
          <div className="seaweed"></div>
        </>
      )}
      {theme === "forest" && (
        <>
          <div className="fireflies"></div>
          <div className="leaves"></div>
          <div className="fog"></div>
        </>
      )}
      {theme === "desert" && (
        <>
          <div className="dunes"></div>
          <div className="sandParticles"></div>
          <div className="heatWaves"></div>
        </>
      )}
    </div>
  );
};

export default Background;
