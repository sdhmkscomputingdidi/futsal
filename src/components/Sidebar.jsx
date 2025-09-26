
import React from 'react';
import { Link } from 'react-router-dom';

function Sidebar({ isVisible }) {
  return (
    <div className={`sidebar ${isVisible ? '' : 'hidden'}`}>
      <h2>Futsal App</h2>
      <Link to="/">Teams</Link>
      <Link to="/add-team">Add Team</Link>
      <Link to="/add-player">Add Player</Link>
      <Link to="/players">Players</Link>
      <Link to="/game-registration">Game Regist</Link>
      <Link to="/game-records">Game Record</Link>
    </div>
  );
}

export default Sidebar;
