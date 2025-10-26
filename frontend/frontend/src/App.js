import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import GalaxyBackground from "./components/background/Galaxy";
import UnderwaterBackground from "./components/background/Underwater";
import ForestBackground from "./components/background/forest";
import DesertBackground from "./components/background/Desert";
import "./components/background/background.css";

function App() {
  const [theme, setTheme] = useState("galaxy");

  const renderBackground = () => {
    switch (theme) {
      case "underwater":
        return <UnderwaterBackground />;
      case "forest":
        return <ForestBackground />;
      case "desert":
        return <DesertBackground />;
      default:
        return <GalaxyBackground />;
    }
  };

  return (
    <Router>
      <div className="app-container">
        <Navbar onThemeChange={setTheme} /> {/* GLOBAL NAVBAR */}

        {renderBackground()}

        <main>
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
