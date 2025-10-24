import React from "react";
import Galaxy from "./Galaxy";
import Forest from "./forest";
import Underwater from "./Underwater";
import Desert from "./Desert";

const Background = ({ theme }) => {
  switch (theme) {
    case "forest":
      return <Forest />;
    case "underwater":
      return <Underwater />;
    case "desert":
      return <Desert />;
    default:
      return <Galaxy />; // default: galaxy
  }
};

export default Background;
