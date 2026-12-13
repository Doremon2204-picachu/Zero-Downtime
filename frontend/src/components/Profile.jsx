import React, { useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';

export default function Profile({ user, token, onUserUpdated, onLogout }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleAvatarUpload(e) {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please choose an image file first.');
      return;
    }

    setError('');
    setSuccess('');
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);

      const response = await axios.post(
        `${API_URL}/api/users/avatar`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      onUserUpdated(response.data.user);
      setSuccess('Avatar updated successfully!');
      setSelectedFile(null);
    } catch (err) {
      const message =
        err.response?.data?.error || 'Avatar upload failed. Please try again.';
      setError(message);
    } finally {
      setUploading(false);
    }
  }

  const initials = (user.name || user.email || '?')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div>
      <div className="avatar-section">
        {user.avatar_url ? (
          <img
            src={user.avatar_url}
            alt={`${user.name}'s avatar`}
            className="avatar-img"
          />
        ) : (
          <div className="avatar-placeholder" aria-label="Default avatar">
            {initials}
          </div>
        )}

        <div className="user-meta">
          <h2>{user.name}</h2>
          <p>{user.email}</p>
        </div>
      </div>

      {error && (
        <div role="alert" className="alert alert-error">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="alert alert-success">
          {success}
        </div>
      )}

      <form onSubmit={handleAvatarUpload}>
        <div className="form-group">
          <label htmlFor="avatar-input">Upload Avatar (PNG, JPG, WEBP, GIF)</label>
          <input
            id="avatar-input"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
          />
        </div>

        <button type="submit" className="btn" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload Avatar'}
        </button>
      </form>

      <button
        type="button"
        className="btn btn-secondary"
        onClick={onLogout}
      >
        Log Out
      </button>
    </div>
  );
}
