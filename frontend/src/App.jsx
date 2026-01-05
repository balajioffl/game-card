

import { Routes, Route } from "react-router-dom";
import HomePage from "./HomePage";
import LoginPage from "./Login";
import RegisterPage from "./Register";
import GamePage from "./PlayGame";
import "./App.css";


function App() {
  return (
    <div className="root">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/play" element={<GamePage />} />
      </Routes>
    </div>
  );
}

export default App;
