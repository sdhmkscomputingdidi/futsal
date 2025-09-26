import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Modal from '../components/Modal';

function Teams() {
  const [teams, setTeams] = useState([]);
  const [isEditModalOpen, setEditModalOpen] = useState(false);
  const [currentTeam, setCurrentTeam] = useState(null);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    const { data, error } = await supabase.from('teams').select('*');
    if (error) console.error('Error fetching teams:', error);
    else setTeams(data);
  };

  const handleEdit = (team) => {
    setCurrentTeam(team);
    setEditModalOpen(true);
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('teams').delete().eq('id', id);
    if (error) console.error('Error deleting team:', error);
    else fetchTeams(); // Refresh list
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const { id, ...updatedFields } = currentTeam;
    const { error } = await supabase.from('teams').update(updatedFields).eq('id', id);
    if (error) console.error('Error updating team:', error);
    else {
      setEditModalOpen(false);
      fetchTeams(); // Refresh list
    }
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setCurrentTeam({ ...currentTeam, [name]: value });
  };

  return (
    <div>
      <h2>Teams</h2>
      <table>
        <thead>
          <tr>
            <th>School Name</th>
            <th>Head Coach</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {teams.map((team) => (
            <tr key={team.id}>
              <td>{team.school_name}</td>
              <td>{team.headcoach}</td>
              <td>
                <button onClick={() => handleEdit(team)}>Edit</button>
                <button onClick={() => handleDelete(team.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isEditModalOpen && (
        <Modal onClose={() => setEditModalOpen(false)}>
          <h2>Edit Team</h2>
          <form onSubmit={handleUpdate}>
            <input name="school_name" value={currentTeam.school_name} onChange={handleFormChange} />
            <input name="headcoach" value={currentTeam.headcoach} onChange={handleFormChange} />
            <input name="category" value={currentTeam.category} onChange={handleFormChange} />
            <input name="group" value={currentTeam.group} onChange={handleFormChange} />
            <input name="status" value={currentTeam.status} onChange={handleFormChange} />
            <input name="details" value={currentTeam.details} onChange={handleFormChange} />
            <button type="submit">Update Team</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

export default Teams;