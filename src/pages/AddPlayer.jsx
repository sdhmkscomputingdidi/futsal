
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';

function AddPlayer() {
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [playerNumber, setPlayerNumber] = useState('');

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [selectedCategory]);

  const fetchCategories = async () => {
    const { data, error } = await supabase.from('teams').select('category');
    if (error) console.error('Error fetching categories:', error);
    else {
      const uniqueCategories = [...new Set(data.map(item => item.category))];
      setCategories(uniqueCategories);
    }
  };

  const fetchTeams = async () => {
    let query = supabase.from('teams').select('id, school_name');
    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }
    const { data, error } = await query;
    if (error) {
      console.error('Error fetching teams:', error);
    } else {
      setTeams(data);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('teams_members')
      .insert([{ team_id: selectedTeam, player_name: playerName, number: playerNumber }]);
    if (error) {
      console.error('Error adding player:', error);
    } else {
      console.log('Player added:', data);
      // Clear form
      setSelectedTeam('');
      setPlayerName('');
      setPlayerNumber('');
    }
  };

  return (
    <div>
      <h2>Add Player</h2>
      <form onSubmit={handleSubmit}>
        <select value={selectedCategory} onChange={(e) => {
          setSelectedCategory(e.target.value);
          setSelectedTeam(''); // Reset selected team when category changes
        }}>
          <option value="">Select Category</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>

        <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} disabled={!selectedCategory}>
          <option value="">Select a team</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.school_name}
            </option>
          ))}
        </select>
        <input type="text" placeholder="Player Name" value={playerName} onChange={(e) => setPlayerName(e.target.value)} />
        <input type="text" placeholder="Number" value={playerNumber} onChange={(e) => setPlayerNumber(e.target.value)} />
        <button type="submit">Add Player</button>
      </form>
    </div>
  );
}

export default AddPlayer;
