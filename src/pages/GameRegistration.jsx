
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { v4 as uuidv4 } from 'uuid';
import { Form, Button, Container, Row, Col, ListGroup, Alert } from 'react-bootstrap';

function GameRegistration() {
  // General state
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [gametime, setGametime] = useState('');

  // Home Team State
  const [homeSchools, setHomeSchools] = useState([]);
  const [homePlayers, setHomePlayers] = useState([]);
  const [homeSelectedCategory, setHomeSelectedCategory] = useState('');
  const [homeSelectedSchoolId, setHomeSelectedSchoolId] = useState('');
  const [homeHeadcoach, setHomeHeadcoach] = useState('');
  const [homePhotoFile, setHomePhotoFile] = useState(null);
  const [homeDetails, setHomeDetails] = useState('');

  // Away Team State
  const [awaySchools, setAwaySchools] = useState([]);
  const [awayPlayers, setAwayPlayers] = useState([]);
  const [awaySelectedCategory, setAwaySelectedCategory] = useState('');
  const [awaySelectedSchoolId, setAwaySelectedSchoolId] = useState('');
  const [awayHeadcoach, setAwayHeadcoach] = useState('');
  const [awayPhotoFile, setAwayPhotoFile] = useState(null);
  const [awayDetails, setAwayDetails] = useState('');

  // Fetch unique categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      const { data, error } = await supabase.from('teams').select('category');
      if (error) console.error('Error fetching categories:', error);
      else {
        const uniqueCategories = [...new Set(data.map(item => item.category))];
        setCategories(uniqueCategories);
      }
    };
    fetchCategories();
  }, []);

  // Generic function to fetch schools based on category
  const fetchSchools = async (category, setSchoolsCallback) => {
    let query = supabase.from('teams').select('id, school_name');
    if (category && category !== 'Not Pool') {
      query = query.eq('category', category);
    }
    const { data, error } = await query;
    if (error) console.error('Error fetching schools:', error);
    else setSchoolsCallback(data || []);
  };

  // Effects for Home Team
  useEffect(() => {
    fetchSchools(homeSelectedCategory, setHomeSchools);
    setHomeSelectedSchoolId('');
    setHomeHeadcoach('');
    setHomePlayers([]);
  }, [homeSelectedCategory]);

  useEffect(() => {
    if (homeSelectedSchoolId) {
      const fetchTeamDetails = async () => {
        const { data: teamData, error: teamError } = await supabase.from('teams').select('headcoach').eq('id', homeSelectedSchoolId).single();
        if (teamError) console.error('Error fetching home team data:', teamError);
        else setHomeHeadcoach(teamData.headcoach);

        const { data: playersData, error: playersError } = await supabase.from('teams_members').select('player_name,number').eq('team_id', homeSelectedSchoolId);
        if (playersError) console.error('Error fetching home players:', playersError);
        else setHomePlayers(playersData);
      };
      fetchTeamDetails();
    } else {
      setHomeHeadcoach('');
      setHomePlayers([]);
    }
  }, [homeSelectedSchoolId]);

  // Effects for Away Team
  useEffect(() => {
    fetchSchools(awaySelectedCategory, setAwaySchools);
    setAwaySelectedSchoolId('');
    setAwayHeadcoach('');
    setAwayPlayers([]);
  }, [awaySelectedCategory]);

  useEffect(() => {
    if (awaySelectedSchoolId) {
      const fetchTeamDetails = async () => {
        const { data: teamData, error: teamError } = await supabase.from('teams').select('headcoach').eq('id', awaySelectedSchoolId).single();
        if (teamError) console.error('Error fetching away team data:', teamError);
        else setAwayHeadcoach(teamData.headcoach);
        
        const { data: playersData, error: playersError } = await supabase.from('teams_members').select('player_name,number').eq('team_id', awaySelectedSchoolId);
        if (playersError) console.error('Error fetching away players:', playersError);
        else setAwayPlayers(playersData);
      };
      fetchTeamDetails();
    } else {
      setAwayHeadcoach('');
      setAwayPlayers([]);
    }
  }, [awaySelectedSchoolId]);

  const uploadPhoto = async (photoFile) => {
    if (!photoFile) return '';
    const fileExt = photoFile.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random()}.${fileExt}`;
    const filePath = `game_photos/${fileName}`;
    const { error: uploadError } = await supabase.storage.from('photos').upload(filePath, photoFile);

    if (uploadError) {
      throw new Error(`Error uploading photo: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage.from('photos').getPublicUrl(filePath);
    return publicUrlData.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!homeSelectedSchoolId || !awaySelectedSchoolId) {
      setMessage('Please select both teams.');
      return;
    }
    setUploading(true);
    setMessage('');

    try {
      const gameId = uuidv4(); // Generate a unique game ID

      const homePhotoUrl = await uploadPhoto(homePhotoFile);
      const awayPhotoUrl = await uploadPhoto(awayPhotoFile);

      const { error: homeInsertError } = await supabase.from('game_regist').insert([{
        game_id: gameId,
        side: 'home',
        team_id: homeSelectedSchoolId,
        photo: homePhotoUrl,
        details: homeDetails,
        gametime: gametime,
      }]);

      if (homeInsertError) {
        throw homeInsertError;
      }

      const { error: awayInsertError } = await supabase.from('game_regist').insert([{
        game_id: gameId,
        side: 'away',
        team_id: awaySelectedSchoolId,
        photo: awayPhotoUrl,
        details: awayDetails,
        gametime: gametime,
      }]);

      if (awayInsertError) {
        throw awayInsertError;
      }

      setMessage('Game registration successful!');
      // Reset form can be added here
    } catch (error) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const renderTeamColumn = (title, selectedCategory, setSelectedCategory, schools, selectedSchoolId, setSelectedSchoolId, headcoach, setPhotoFile, setDetails, players) => (
    <Col md={6}>
      <h3>{title}</h3>
      <Form.Group className="mb-3">
        <Form.Label>Category</Form.Label>
        <Form.Select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} required>
          <option value="">Select Category</option>
          <option value="Not Pool">Not Pool</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>School</Form.Label>
        <Form.Select value={selectedSchoolId} onChange={(e) => setSelectedSchoolId(e.target.value)} required disabled={!selectedCategory}>
          <option value="">Select School</option>
          {schools.map(sch => <option key={sch.id} value={sch.id}>{sch.school_name}</option>)}
        </Form.Select>
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Head Coach</Form.Label>
        <Form.Control type="text" placeholder="Head Coach" value={headcoach} readOnly />
      </Form.Group>
      
      <Form.Group className="mb-3">
        <Form.Label>Photo</Form.Label>
        <Form.Control type="file" name="photo" accept="image/*" onChange={(e) => setPhotoFile(e.target.files[0])} />
      </Form.Group>

      <Form.Group className="mb-3">
        <Form.Label>Details</Form.Label>
        <Form.Control as="textarea" rows={3} name="details" placeholder="Details" onChange={(e) => setDetails(e.target.value)} />
      </Form.Group>

      {players.length > 0 && (
        <>
          <h5>Player List</h5>
          <ListGroup>
            {players.map((player, index) => <ListGroup.Item key={index}>{player.player_name} ({player.number})</ListGroup.Item>)}
          </ListGroup>
        </>
      )}
    </Col>
  );

  return (
    <Container>
      <h2>Game Registration</h2>
      <Form onSubmit={handleSubmit}>
        <Row>
          {renderTeamColumn('Home Team', homeSelectedCategory, setHomeSelectedCategory, homeSchools, homeSelectedSchoolId, setHomeSelectedSchoolId, homeHeadcoach, setHomePhotoFile, setHomeDetails, homePlayers)}
          {renderTeamColumn('Away Team', awaySelectedCategory, setAwaySelectedCategory, awaySchools, awaySelectedSchoolId, setAwaySelectedSchoolId, awayHeadcoach, setAwayPhotoFile, setAwayDetails, awayPlayers)}
        </Row>
        <Row className="justify-content-md-center mt-3">
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>Game Time</Form.Label>
              <Form.Control type="datetime-local" name="gametime" value={gametime} onChange={(e) => setGametime(e.target.value)} required />
            </Form.Group>
            <Button type="submit" disabled={uploading} className="w-100">{uploading ? 'Uploading...' : 'Register Game'}</Button>
          </Col>
        </Row>
      </Form>
      {message && <Alert variant="info" className="mt-3">{message}</Alert>}
    </Container>
  );
}

export default GameRegistration;
