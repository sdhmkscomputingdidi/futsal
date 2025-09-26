import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import Modal from '../components/Modal';

function GameRecords() {
  const [gameRecords, setGameRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isImageModalOpen, setImageModalOpen] = useState(false);
  const [currentImageUrl, setCurrentImageUrl] = useState('');

  useEffect(() => {
    fetchGameRecords();
  }, []);

  const fetchGameRecords = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('game_regist')
      .select('id, details, gametime, photo, teams(category, school_name, headcoach, group)');

    if (error) {
      console.error('Error fetching game records:', error);
      setError(error.message);
    } else {
      setGameRecords(data);
    }
    setLoading(false);
  };

  const handleImageClick = (imageUrl) => {
    setCurrentImageUrl(imageUrl);
    setImageModalOpen(true);
  };

  const handleCloseImageModal = () => {
    setImageModalOpen(false);
    setCurrentImageUrl('');
  };

  if (loading) return <div>Loading game records...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h2>Game Records</h2>
      <table>
        <thead>
          <tr>
            <th>ID</th>
	   <th>GameTime</th>
            <th>Category</th>
            <th>School Name</th>
            <th>Head Coach</th>
            <th>Group</th>
            <th>Details</th>
            <th>Photo</th>
          </tr>
        </thead>
        <tbody>
          {gameRecords.map((record) => (
            <tr key={record.id}>
              <td>{record.id}</td>
	     <td>{record.gametime}</td>
              <td>{record.teams?.category || 'N/A'}</td>
              <td>{record.teams?.school_name || 'N/A'}</td>
              <td>{record.teams?.headcoach || 'N/A'}</td>
              <td>{record.teams?.group || 'N/A'}</td>
              <td>{record.details}</td>
              <td>
                {record.photo ? (
                  <img
                    src={record.photo}
                    alt="Game"
                    style={{ width: '100px', height: 'auto', cursor: 'pointer' }}
                    onClick={() => handleImageClick(record.photo)}
                  />
                ) : (
                  'No Photo'
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {isImageModalOpen && (
        <Modal onClose={handleCloseImageModal}>
          <img src={currentImageUrl} alt="Zoomed Game" style={{ maxWidth: '100%', maxHeight: '100%', width: 'auto', height: 'auto' }} />
        </Modal>
      )}
    </div>
  );
}

export default GameRecords;
