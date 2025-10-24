import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import GalaxyBackground from "./components/background/GalaxyBackground";
import UnderwaterBackground from "./components/background/UnderwaterBackground";
import ForestBackground from "./components/background/ForestBackground";
import DesertBackground from "./components/background/DesertBackground";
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
        {renderBackground()}

        <nav className="navbar">
          <h2 className="logo">🌌 Nebula</h2>
          <div className="nav-links">
            <Link to="/">Home</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </div>

          <select
            className="theme-selector"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="galaxy">Galaxy</option>
            <option value="underwater">Underwater</option>
            <option value="forest">Forest</option>
            <option value="desert">Desert</option>
          </select>
        </nav>

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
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

