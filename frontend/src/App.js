import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = 'http://localhost:8000';

function App() {
  const [Comments, setComments] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  // Run on mount
  useEffect(() => {
    fetchComments();
  }, []);

  // Fetch all Comments from backend
  const fetchComments = async () => {
    try {
      const response = await axios.get(`${API_BASE}/Comments/`);
      setComments(response.data);
    } catch (error) {
      console.error('Error fetching Comments:', error);
    }
  };

  // Function to create a new Comment
  const createComment = async () => {
    try {
      const response = await axios.post(`${API_BASE}/Comments/`, {
        name, 
        description
      });
      setComments([...Comments, response.data]);
      setName('');
      setDescription('');
    } catch (error) {
      console.error('Error creating Comment:', error);
    }
  };

  // Update Comment
  const updateComment = async () => {
    try {
      const response = await axios.put(`${API_BASE}/Comments/${editingId}`, {
        name,
        description
      });
      setComments(Comments.map(Comment => Comment.id === editingId? response.data : Comment));
      setEditingId(null);
      setName('');
      setDescription('');
    } catch (error) {
      console.error("Error updating Comment:", error);
    }
  };

  // Delete Comment
  const deleteComment = async (id) => {
    try {
      await axios.delete(`${API_BASE}/Comments/${id}`);
      setComments(Comments.filter(Comment => Comment.id !== id));
    } catch (error) {
      console.error('Error deleting Comment:', error);
    }
  };

  // Edit Comment
  const startEdit = (Comment) => {
    setEditingId(Comment.id);
    setName(Comment.name);
    setDescription(Comment.description);
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setName('')
    setDescription('')
  };

  return (
    <div className="App">
      <h1>Comment Section App</h1>

      <div className="Comment-form">
        <h2>{editingId ? 'Edit Comment' : 'Create Comment'}</h2>
        <input 
          type="text"  
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        {editingId ? (
          <>
            <button onClick={updateComment}>Update</button>
            <button onClick={cancelEdit}>Cancel</button>
          </>
        ) : (
          <button onClick={createComment}>Create</button>
        )}
      </div>
      <div className="Comments-list">
        <h2>Comments</h2>
        {Comments.length === 0 ? (
          <p>No Comments found</p>
        ) : (
          <ul>
            {Comments.map(Comment => (
              <li key={Comment.id}>
                <h3>{Comment.name}</h3>
                <p>{Comment.description}</p>
                <button onClick={() => startEdit(Comment)}>Edit</button>
                <button onClick={() => deleteComment(Comment.id)}>Delete</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
