import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './output.css';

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

  const formatDate = (dateStr) => {
    const utcString = dateStr.endsWith('Z') ? dateStr : `${dateStr}Z`;
    return new Date(utcString).toLocaleString();
  };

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
    setImageUrl(Comment.image_url);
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
      <h1 className="text-4xl py-10">Comment Section</h1>

      <button onClick={resetComments} className="rounded-md bg-red-400 px-4 py-2 text-white hover:bg-red-500 my-5">Reset to default comments</button>

      <div className="Comment-form">
        <h2 className="text-2xl">{editingId ? 'Edit Comment' : 'Create Comment'}</h2>
        <div className="flex flex-col gap-2 my-5 justify-center items-center">
          <input 
            className="border-1 border-gray-300 px-2 py-1 w-200"
            type="text"  
            placeholder="Author Name"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <textarea
            className="border-1 border-gray-300 px-2 py-1 w-200"
            rows="4"
            placeholder="Body Text"
            value={bodyText}
            onChange={(e) => setBodyText(e.target.value)}
          />
          <input
            className="border-1 border-gray-300 px-2 py-1 w-200"
            type="text"
            placeholder="Image Url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </div>
        {editingId ? (
          <>
            <button onClick={updateComment} className="rounded-md bg-blue-400 px-4 py-2 text-white hover:bg-blue-500 m-5">Update</button>
            <button onClick={cancelEdit} className="rounded-md bg-red-400 px-4 py-2 text-white hover:bg-red-500 m-5">Cancel</button>
          </>
        ) : (
          <button onClick={createComment} className="rounded-md bg-blue-400 px-4 py-2 text-white hover:bg-blue-500 my-5">Create</button>
        )}
      </div>
      <div className="Comments-list">
        <h2 className="text-2xl">Comments</h2>
        {Comments.length === 0 ? (
          <p>No Comments found</p>
        ) : (
          <div className="flex flex-col items-center">
            <ul>
              {Comments.map(Comment => (
                <li key={Comment.id}>
                  <div className="w-200 border-1 border-gray-300 px-4 py-2 my-5">
                    {Comment.id === editingId? 
                    ( 
                      <div className="flex flex-col gap-2 my-5 justify-center items-center">
                        <input 
                          className="border-1 border-gray-300 px-2 py-1 w-200"
                          type="text"  
                          placeholder="Author Name"
                          value={author}
                          onChange={(e) => setAuthor(e.target.value)}
                        />
                        <textarea
                          className="border-1 border-gray-300 px-2 py-1 w-200"
                          rows="4"
                          placeholder="Body Text"
                          value={bodyText}
                          onChange={(e) => setBodyText(e.target.value)}
                        />
                        <input
                          className="border-1 border-gray-300 px-2 py-1 w-200"
                          type="text"
                          placeholder="Image Url"
                          value={imageUrl}
                          onChange={(e) => setImageUrl(e.target.value)}
                        />
                        <p className="font-bold">Likes: {Comment.likes}</p>
                        <div className="flex flex-row gap-5 my-5 justify-center items-center">
                          <button onClick={updateComment} className="rounded-md bg-blue-400 px-4 py-2 text-white hover:bg-blue-500">Update</button>
                          <button onClick={cancelEdit} className="rounded-md bg-red-400 px-4 py-2 text-white hover:bg-red-500">Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 my-5 justify-center items-center">
                        <h3 className="text-lg font-bold">Comment by {Comment.author} at {formatDate(Comment.date)}</h3>
                        <p className="text-gray-700 my-3">{Comment.body_text}</p>
                        {Comment.image_url !== ""&& (
                          <img src={Comment.image_url} className="w-40"/>
                        )}
                        <p className="font-bold">Likes: {Comment.likes}</p>
                        <div className="flex flex-row gap-5 my-5 justify-center items-center">
                          <button onClick={() => adjustLikes(1, Comment)} className="rounded-md bg-green-400 px-4 py-2 text-white hover:bg-green-500">Add Like</button>
                          <button onClick={() => adjustLikes(-1, Comment)} className="rounded-md bg-red-400 px-4 py-2 text-white hover:bg-red-500">Remove Like</button>
                          <button onClick={() => startEdit(Comment)} className="rounded-md bg-blue-400 px-4 py-2 text-white hover:bg-blue-500">Edit</button>
                          <button onClick={() => deleteComment(Comment.id)} className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-800">Delete</button>
                        </div>
                      </div>
                      )}  
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
