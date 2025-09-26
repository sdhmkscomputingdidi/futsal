import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Modal from '../components/Modal';

function Players() {
  const [players, setPlayers] = useState([]);
  const [teams, setTeams] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPlayers();
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [selectedCategory]);

  const fetchPlayers = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('teams_members').select('id, number,player_name, team_id, teams(school_name)');
    if (error) {
      console.error('Error fetching players:', error);
      setError(error.message);
    } else {
      setPlayers(data);
    }
    setLoading(false);
  };

  const fetchCategories = async () => {
    const { data, error } = await supabase.from('teams').select('category');
    if (error) console.error('Error fetching categories:', error);
    else {
      const uniqueCategories = [...new Set(data.map(item => item.category))];
      setCategories(uniqueCategories);
    }
  };

  const fetchTeams = async () => {
    let query = supabase.from('teams').select('id, school_name, category');
    if (selectedCategory) {
      query = query.eq('category', selectedCategory);
    }
    const { data, error } = await query;
    if (error) console.error('Error fetching teams:', error);
    else setTeams(data);
  };

  const handleEdit = (player) => {
    setCurrentPlayer(player);
    if (player.teams?.category) {
      setSelectedCategory(player.teams.category);
    } else {
      setSelectedCategory('');
    }
    setEditModalOpen(true);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('teams_members').delete().eq('id', id);
    if (error) console.error('Error deleting player:', error);
    else fetchPlayers(); // Refresh list
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const { id, player_name, team_id } = currentPlayer;
    const { error } = await supabase.from('teams_members').update({ player_name, team_id }).eq('id', id);
    if (error) console.error('Error updating player:', error);
    else {
      setEditModalOpen(false);
      fetchPlayers(); // Refresh list
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setCurrentPlayer({ ...currentPlayer, [name]: value });
  };

  if (loading) return <div>Loading players...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Players</h2>
      <table>
        <thead>
          <tr>
            <th>Player Name</th>
            <th>Team</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {players.map((player) => (
            <tr key={player.id}>
              <td>{player.player_name} ({player.number})</td>
              <td>{player.teams?.school_name || 'N/A'}</td>
              <td>
                <button onClick={() => handleEdit(player)}>Edit</button>
                <button onClick={() => handleDelete(player.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isEditModalOpen && currentPlayer && (
        <Modal onClose={() => setEditModalOpen(false)}>
          <h2>Edit Player</h2>
          <form onSubmit={handleUpdate}>
            <input name="player_name" value={currentPlayer.player_name} onChange={handleFormChange} />
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="">Select Category</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <select name="team_id" value={currentPlayer.team_id} onChange={handleFormChange} disabled={!selectedCategory}>
              {teams.map(team => (
                <option key={team.id} value={team.id}>{team.school_name}</option>
              ))}
            </select>
            <button type="submit">Update Player</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Players;
