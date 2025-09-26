import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import AddTeam from './pages/AddTeam';
import AddPlayer from './pages/AddPlayer';
import Teams from './pages/Teams';
import Players from './pages/Players';
import GameRegistration from './pages/GameRegistration';
import GameRecords from './pages/GameRecords';
import './index.css';

function App() {
  const [isSidebarVisible, setSidebarVisible] = useState(true);

  const toggleSidebar = () => {
    setSidebarVisible(!isSidebarVisible);
  };

  return (
    <Router>
      <div className="app-container">
        <Sidebar isVisible={isSidebarVisible} />
        {isSidebarVisible && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
        <div className="main-content">
          <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
            ☰
          </button>
          <Routes>
            
            <Route path="/add-team" element={<AddTeam />} />
            <Route path="/add-player" element={<AddPlayer />} />
		<Route path="/" element={<Teams />} />
            <Route path="/players" element={<Players />} />
            <Route path="/game-registration" element={<GameRegistration />} />
            <Route path="/game-records" element={<GameRecords />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
