
import React, { useState } from 'react';
import { supabase } from '../supabase';

function AddTeam() {
  const [category, setCategory] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [headcoach, setHeadcoach] = useState('');
  const [group, setGroup] = useState('');
  const [status, setStatus] = useState('');
  const [details, setDetails] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('teams')
      .insert([{ category, school_name: schoolName, headcoach, group, status, details }]);
    if (error) {
      console.error('Error adding team:', error);
    } else {
      console.log('Team added:', data);
      // Clear form
      setCategory('');
      setSchoolName('');
      setHeadcoach('');
      setGroup('');
      setStatus('');
      setDetails('');
    }
  };

  return (
    <div>
      <h2>Add Team</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
        <input type="text" placeholder="School Name" value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
        <input type="text" placeholder="Head Coach" value={headcoach} onChange={(e) => setHeadcoach(e.target.value)} />
        <input type="text" placeholder="Group" value={group} onChange={(e) => setGroup(e.target.value)} />
        <input type="text" placeholder="Status" value={status} onChange={(e) => setStatus(e.target.value)} />
        <input type="text" placeholder="Details" value={details} onChange={(e) => setDetails(e.target.value)} />
        <button type="submit">Add Team</button>
      </form>
    </div>
  );
}

export default AddTeam;
