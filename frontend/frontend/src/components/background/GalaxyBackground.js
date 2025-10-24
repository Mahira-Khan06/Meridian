import React, { useEffect } from "react";

const Background = ({ theme = "galaxy" }) => {
  // Dynamically import CSS file for current theme
  useEffect(() => {
    import(`./${theme}.css`);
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
