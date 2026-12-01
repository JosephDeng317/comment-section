import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_BASE = 'http://localhost:8000';

function App() {
  const [Comments, setComments] = useState([]);
  const [author, setAuthor] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [likes, setLikes] = useState(0);
  const [imageUrl, setImageUrl] = useState('')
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
      const dateTimeNow = new Date().toISOString();
      const response = await axios.post(`${API_BASE}/Comments/`, {
        author: author, 
        body_text: bodyText,
        date: dateTimeNow,
        likes: likes,
        image_url: imageUrl,
      });
      setComments([...Comments, response.data]);
      setAuthor('');
      setBodyText('');
      setLikes(0);
      setImageUrl('');
    } catch (error) {
      console.error('Error creating Comment:', error);
    }
  };

  // Update Comment
  const updateComment = async () => {
    try {
      const dateTimeNow = new Date().toISOString();
      const response = await axios.put(`${API_BASE}/Comments/${editingId}`, {
        author: author, 
        body_text: bodyText,
        date: dateTimeNow,
        likes: likes,
        image_url: imageUrl,
      });
      setComments(Comments.map(Comment => Comment.id === editingId? response.data : Comment));
      setEditingId(null);
      setAuthor('');
      setBodyText('');
      setLikes(0);
      setImageUrl('');
    } catch (error) {
      console.error("Error updating Comment:", error);
    }
  };

  const adjustLikes = async (change, TargetComment) => {
    try {
      const response = await axios.put(`${API_BASE}/Comments/${TargetComment.id}`, {
        author: TargetComment.author,
        body_text: TargetComment.body_text,
        date: TargetComment.date,
        likes: Math.max(0, TargetComment.likes + change),
        image_url: TargetComment.image_url,
      });
      setComments(Comments.map(Comment => Comment.id === TargetComment.id? response.data : Comment));
    } catch (error) {
      console.error("Error adjusting likes");
    }
  }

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
    setAuthor(Comment.author);
    setBodyText(Comment.body_text);
  };

  // Cancel edit
  const cancelEdit = () => {
    setEditingId(null);
    setAuthor('')
    setBodyText('')
  };

  // Reset to default comments
  const resetComments = async () => {
    try {
      const response = await axios.put(`${API_BASE}/Comments/reset`)
      setComments(response.data)
    } catch (error) {
      console.error('Error resetting comments')
    }
  }

  return (
    <div className="App">
      <h1>Comment Section App</h1>

      <button onClick={resetComments}>Reset to default comments</button>

      <div className="Comment-form">
        <h2>{editingId ? 'Edit Comment' : 'Create Comment'}</h2>
        <input 
          type="text"  
          placeholder="Author"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <input
          type="text"
          placeholder="Body Text"
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
        />
        <input
          type="text"
          placeholder="Image Url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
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
                <h3>{Comment.author}</h3>
                <p>{Comment.body_text}</p>
                <p>Posted at {Comment.date}</p>
                <p>Likes: {Comment.likes}</p>
                <img src={Comment.image_url} className="comment-image" alt="image" />
                <button onClick={() => adjustLikes(1, Comment)}>Add Like</button>
                <button onClick={() => adjustLikes(-1, Comment)}>Remove Like</button>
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
