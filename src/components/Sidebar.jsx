
import React from 'react';
import { Nav } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';

function Sidebar({ isVisible }) {
  return (
    <div className={`sidebar ${isVisible ? '' : 'hidden'}`}>
      <h2>Futsal App</h2>
      <Nav className="flex-column">
       
        <LinkContainer to="/add-team">
          <Nav.Link>Add Team</Nav.Link>
        </LinkContainer>
        <LinkContainer to="/add-player">
          <Nav.Link>Add Player</Nav.Link>
        </LinkContainer>
	 <LinkContainer to="/">
          <Nav.Link>Teams</Nav.Link>
        </LinkContainer>
        <LinkContainer to="/players">
          <Nav.Link>Players</Nav.Link>
        </LinkContainer>
        <LinkContainer to="/game-registration">
          <Nav.Link>Game Regist</Nav.Link>
        </LinkContainer>
        <LinkContainer to="/game-records">
          <Nav.Link>Game Record</Nav.Link>
        </LinkContainer>
      </Nav>
    </div>
  );
}

export default Sidebar;
