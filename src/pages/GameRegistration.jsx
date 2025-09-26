
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';

function GameRegistration() {
  const [categories, setCategories] = useState([]);
  const [schools, setSchools] = useState([]);
  const [players, setPlayers] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSchoolId, setSelectedSchoolId] = useState('');
  const [headcoach, setHeadcoach] = useState('');
  const [formData, setFormData] = useState({ gametime: '', details: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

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

  // Fetch schools when a category is selected
  useEffect(() => {
    if (selectedCategory) {
      const fetchSchools = async () => {
        const { data, error } = await supabase.from('teams').select('id, school_name').eq('category', selectedCategory);
        if (error) console.error('Error fetching schools:', error);
        else setSchools(data);
      };
      fetchSchools();
    } else {
      setSchools([]);
    }
    setSelectedSchoolId('');
    setHeadcoach('');
    setPlayers([]);
  }, [selectedCategory]);

  // Fetch team details (headcoach, players) when a school is selected
  useEffect(() => {
    if (selectedSchoolId) {
      const fetchTeamDetails = async () => {
        // Fetch headcoach
        const { data: teamData, error: teamError } = await supabase.from('teams').select('headcoach').eq('id', selectedSchoolId).single();
        if (teamError) console.error('Error fetching team data:', teamError);
        else setHeadcoach(teamData.headcoach);

        // Fetch players
        const { data: playersData, error: playersError } = await supabase.from('teams_members').select('player_name,number').eq('team_id', selectedSchoolId);
        if (playersError) console.error('Error fetching players:', playersError);
        else setPlayers(playersData);
      };
      fetchTeamDetails();
    } else {
      setHeadcoach('');
      setPlayers([]);
    }
  }, [selectedSchoolId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setPhotoFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSchoolId) {
      setMessage('Please select a team.');
      return;
    }
    setUploading(true);
    let photoUrl = '';
    if (photoFile) {
      const fileExt = photoFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `game_photos/${fileName}`;
      const { error: uploadError } = await supabase.storage.from('photos').upload(filePath, photoFile);

      if (uploadError) {
        setMessage(`Error uploading photo: ${uploadError.message}`);
        setUploading(false);
        return;
      }

      const { data: publicUrlData } = supabase.storage.from('photos').getPublicUrl(filePath);
      photoUrl = publicUrlData.publicUrl;
    }

    const { error } = await supabase.from('game_regist').insert([{
      team_id: selectedSchoolId,
      gametime: formData.gametime,
      photo: photoUrl,
      details: formData.details,
    }]);

    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage('Game registration successful!');
      // Reset form
      setSelectedCategory('');
      setSelectedSchoolId('');
      setFormData({ gametime: '', details: '' });
      setPhotoFile(null);
    }
  };

  return (
    <div>
      <h2>Game Registration</h2>
      <form onSubmit={handleSubmit}>
        <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} required>
          <option value="">Select Category</option>
          {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
        </select>

        <select value={selectedSchoolId} onChange={(e) => setSelectedSchoolId(e.target.value)} required disabled={!selectedCategory}>
          <option value="">Select School</option>
          {schools.map(sch => <option key={sch.id} value={sch.id}>{sch.school_name}</option>)}
        </select>

        <input type="text" placeholder="Head Coach" value={headcoach} readOnly />
        <input type="datetime-local" name="gametime" value={formData.gametime} onChange={handleInputChange} required />
        <input type="file" name="photo" accept="image/*" onChange={handleFileChange} />
        <textarea name="details" placeholder="Details" value={formData.details} onChange={handleInputChange}></textarea>
        
        <button type="submit" disabled={uploading}>{uploading ? 'Uploading...' : 'Register Game'}</button>
      </form>

      {message && <p>{message}</p>}

      {players.length > 0 && (
        <div>
          <h3>Player List</h3>
          <ul>
            {players.map((player, index) => <li key={index}>{player.player_name} ({player.number})</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

export default GameRegistration;
