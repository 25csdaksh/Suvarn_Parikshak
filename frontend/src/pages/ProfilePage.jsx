import { useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    try {
      const { data } = await api.put('/auth/profile', { name, email });
      updateUser(data.user);
      setProfileMsg('Profile updated successfully.');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile.');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPassMsg('');
    setPassErr('');
    try {
      const { data } = await api.put('/auth/password', { currentPassword, newPassword });
      setPassMsg(data.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setPassErr(err.response?.data?.message || 'Failed to change password.');
    }
  };

  return (
    <div className="grid" style={{ gap: '1.5rem', maxWidth: '720px' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem' }}>User Profile</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
          Manage your account details and password.
        </p>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Account Information</h3>
        {profileMsg && <div className="alert alert-success">{profileMsg}</div>}
        {profileErr && <div className="alert alert-error">{profileErr}</div>}

        <form onSubmit={handleProfileSave}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <input type="text" className="form-input" value={user?.role?.toUpperCase() || ''} disabled />
          </div>
          <button type="submit" className="btn btn-primary">
            <Save size={16} /> Update Profile
          </button>
        </form>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Change Password</h3>
        {passMsg && <div className="alert alert-success">{passMsg}</div>}
        {passErr && <div className="alert alert-error">{passErr}</div>}

        <form onSubmit={handlePasswordChange}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              type="password"
              className="form-input"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input
              type="password"
              className="form-input"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-secondary">
            <KeyRound size={16} /> Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
