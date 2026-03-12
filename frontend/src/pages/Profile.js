import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
  // Form data state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contactNumber: '',
    address: '',
    department: '',
    semester: ''
  });

  // Password change state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // Load user data when component mounts
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        contactNumber: user.contactNumber || '',
        address: user.address || '',
        department: user.department || '',
        semester: user.semester || ''
      });
    }
  }, [user]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle password input changes
  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  // Handle save profile
  const handleSave = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      const updateData = {
        name: formData.name,
        email: formData.email,
        contactNumber: formData.contactNumber,
        address: formData.address
      };

      // Add student-specific fields
      if (user.role === 'student') {
        updateData.department = formData.department;
        updateData.semester = formData.semester;
      }

      const response = await axios.put(
        'http://localhost:5000/api/auth/profile',
        updateData,
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        updateUser(response.data.user);
        setMessage({ 
          type: 'success', 
          text: 'Profile updated successfully!' 
        });
        
        // Redirect back to profile view after 1.5 seconds
        setTimeout(() => {
          navigate('/profile');
        }, 1500);
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Error updating profile' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Handle password change
  const handlePasswordChangeSubmit = async () => {
    // Validation
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'All password fields are required' });
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      
      const response = await axios.put(
        'http://localhost:5000/api/auth/change-password',
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        },
        {
          headers: { 'Authorization': `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setMessage({ 
          type: 'success', 
          text: 'Password changed successfully!' 
        });
        
        // Reset password form
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setShowPasswordForm(false);
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: error.response?.data?.message || 'Error changing password' 
      });
    } finally {
      setLoading(false);
    }
  };

  // If we're on the edit page (check URL)
  if (window.location.pathname === '/profile/edit') {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>✏️ Edit Profile</h1>
        </div>

        {message.text && (
          <div style={{
            ...styles.messageBox,
            backgroundColor: message.type === 'success' ? '#e8f5e9' : '#ffebee',
            color: message.type === 'success' ? '#2e7d32' : '#c62828',
            borderColor: message.type === 'success' ? '#a5d6a7' : '#ef9a9a'
          }}>
            <span>{message.type === 'success' ? '✅' : '❌'}</span>
            <span>{message.text}</span>
          </div>
        )}

        <div style={styles.card}>
          <div style={styles.formGroup}>
            <label style={styles.label}>Full Name</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Contact Number</label>
            <input
              type="text"
              name="contactNumber"
              value={formData.contactNumber}
              onChange={handleChange}
              style={styles.input}
            />
          </div>

          {user?.role === 'student' && (
            <>
              <div style={styles.formGroup}>
                <label style={styles.label}>Department</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Semester</label>
                <input
                  type="number"
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  min="1"
                  max="8"
                  style={styles.input}
                />
              </div>
            </>
          )}

          <div style={styles.formGroup}>
            <label style={styles.label}>Address</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
              style={styles.textarea}
            />
          </div>

          <div style={styles.buttonGroup}>
            <button
              onClick={handleSave}
              disabled={loading}
              style={{
                ...styles.saveButton,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              onClick={() => navigate('/profile')}
              style={styles.cancelButton}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ============================================
  // PROFILE VIEW PAGE (Read-only with Edit & Password Buttons)
  // ============================================
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Profile</h1>
        <div style={styles.headerButtons}>
          <button 
            onClick={() => setShowPasswordForm(!showPasswordForm)}
            style={styles.passwordButton}
          >
            🔐 Change Password
          </button>
          <button 
            onClick={() => navigate('/profile/edit')}
            style={styles.editButton}
          >
            ✏️ Edit Profile
          </button>
        </div>
      </div>

      {message.text && (
        <div style={{
          ...styles.messageBox,
          backgroundColor: message.type === 'success' ? '#e8f5e9' : '#ffebee',
          color: message.type === 'success' ? '#2e7d32' : '#c62828',
          borderColor: message.type === 'success' ? '#a5d6a7' : '#ef9a9a',
          marginBottom: '20px'
        }}>
          <span>{message.type === 'success' ? '✅' : '❌'}</span>
          <span>{message.text}</span>
        </div>
      )}

      {/* Password Change Form */}
      {showPasswordForm && (
        <div style={styles.passwordCard}>
          <h3 style={styles.passwordTitle}>Change Password</h3>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={passwordData.currentPassword}
              onChange={handlePasswordChange}
              placeholder="Enter current password"
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>New Password</label>
            <input
              type="password"
              name="newPassword"
              value={passwordData.newPassword}
              onChange={handlePasswordChange}
              placeholder="Enter new password (min 6 characters)"
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Confirm New Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwordData.confirmPassword}
              onChange={handlePasswordChange}
              placeholder="Confirm new password"
              style={styles.input}
            />
          </div>

          <div style={styles.passwordButtonGroup}>
            <button
              onClick={handlePasswordChangeSubmit}
              disabled={loading}
              style={{
                ...styles.savePasswordButton,
                opacity: loading ? 0.7 : 1,
                cursor: loading ? 'not-allowed' : 'pointer'
              }}
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
            <button
              onClick={() => {
                setShowPasswordForm(false);
                setPasswordData({
                  currentPassword: '',
                  newPassword: '',
                  confirmPassword: ''
                });
              }}
              style={styles.cancelPasswordButton}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div style={styles.card}>
        {/* Profile Header with Avatar */}
        <div style={styles.profileHeader}>
          <div style={styles.avatar}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div style={styles.headerInfo}>
            <h2 style={styles.userName}>{user?.name}</h2>
            <p style={styles.userRole}>{user?.role === 'student' ? '🎓 Student' : '👨‍🏫 Librarian'}</p>
          </div>
        </div>

        {/* Profile Information Grid */}
        <div style={styles.infoGrid}>
          {/* Student ID (for students only) */}
          {user?.role === 'student' && (
            <div style={styles.infoItem}>
              <label style={styles.label}>Student ID</label>
              <div style={styles.valueBox}>
                <span style={styles.icon}>🆔</span>
                <span style={styles.value}>{user?.studentId || 'Not assigned'}</span>
              </div>
            </div>
          )}

          {/* Full Name */}
          <div style={styles.infoItem}>
            <label style={styles.label}>Full Name</label>
            <div style={styles.valueBox}>
              <span style={styles.icon}>👤</span>
              <span style={styles.value}>{user?.name}</span>
            </div>
          </div>

          {/* Email */}
          <div style={styles.infoItem}>
            <label style={styles.label}>Email Address</label>
            <div style={styles.valueBox}>
              <span style={styles.icon}>📧</span>
              <span style={styles.value}>{user?.email}</span>
            </div>
          </div>

          {/* Contact Number */}
          <div style={styles.infoItem}>
            <label style={styles.label}>Contact Number</label>
            <div style={styles.valueBox}>
              <span style={styles.icon}>📞</span>
              <span style={styles.value}>{user?.contactNumber || 'Not provided'}</span>
            </div>
          </div>

          {/* Department (for students) */}
          {user?.role === 'student' && (
            <div style={styles.infoItem}>
              <label style={styles.label}>Department</label>
              <div style={styles.valueBox}>
                <span style={styles.icon}>🏛️</span>
                <span style={styles.value}>{user?.department || 'Not assigned'}</span>
              </div>
            </div>
          )}

          {/* Semester (for students) */}
          {user?.role === 'student' && (
            <div style={styles.infoItem}>
              <label style={styles.label}>Semester</label>
              <div style={styles.valueBox}>
                <span style={styles.icon}>📚</span>
                <span style={styles.value}>{user?.semester || 'Not assigned'}</span>
              </div>
            </div>
          )}

          {/* Address */}
          <div style={styles.infoItemFull}>
            <label style={styles.label}>Address</label>
            <div style={styles.valueBox}>
              <span style={styles.icon}>📍</span>
              <span style={styles.value}>{user?.address || 'Not provided'}</span>
            </div>
          </div>

          {/* Account Created */}
          <div style={styles.infoItemFull}>
            <label style={styles.label}>Account Created</label>
            <div style={styles.valueBox}>
              <span style={styles.icon}>📅</span>
              <span style={styles.value}>
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Security Note */}
        <div style={styles.securityNote}>
          <span style={styles.securityIcon}>🔒</span>
          <span style={styles.securityText}>
            Your password is encrypted and never shared. Click "Change Password" to update.
          </span>
        </div>
      </div>
    </div>
  );
};

// Styles
const styles = {
  container: {
    maxWidth: '900px',
    margin: '0 auto',
    padding: '20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '30px'
  },
  title: {
    fontSize: '28px',
    color: '#333',
    margin: 0
  },
  headerButtons: {
    display: 'flex',
    gap: '10px'
  },
  editButton: {
    padding: '12px 24px',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s'
  },
  passwordButton: {
    padding: '12px 24px',
    background: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.3s'
  },
  card: {
    background: 'white',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
  },
  passwordCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '30px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    marginBottom: '20px',
    border: '2px solid #4caf50'
  },
  passwordTitle: {
    fontSize: '20px',
    color: '#4caf50',
    marginBottom: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  profileHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    marginBottom: '30px',
    paddingBottom: '20px',
    borderBottom: '2px solid #f0f0f0'
  },
  avatar: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '36px',
    fontWeight: '600'
  },
  headerInfo: {
    flex: 1
  },
  userName: {
    fontSize: '24px',
    margin: '0 0 5px 0',
    color: '#333'
  },
  userRole: {
    fontSize: '16px',
    color: '#666',
    margin: 0
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '25px'
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column'
  },
  infoItemFull: {
    display: 'flex',
    flexDirection: 'column',
    gridColumn: 'span 2'
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#666',
    marginBottom: '8px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  valueBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '12px',
    background: '#f8f9fa',
    borderRadius: '8px',
    border: '1px solid #e9ecef'
  },
  icon: {
    fontSize: '18px'
  },
  value: {
    fontSize: '16px',
    color: '#333'
  },
  securityNote: {
    marginTop: '30px',
    padding: '16px',
    background: '#f8f9fa',
    border: '1px solid #e9ecef',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  securityIcon: {
    fontSize: '20px'
  },
  securityText: {
    color: '#666',
    fontSize: '14px'
  },
  messageBox: {
    padding: '15px',
    borderRadius: '8px',
    border: '1px solid',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  // Edit form styles
  formGroup: {
    marginBottom: '20px'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.3s'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '15px',
    resize: 'vertical',
    minHeight: '80px',
    outline: 'none'
  },
  buttonGroup: {
    display: 'flex',
    gap: '15px',
    marginTop: '20px'
  },
  saveButton: {
    flex: 1,
    padding: '12px',
    background: '#1976d2',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  cancelButton: {
    padding: '12px 24px',
    background: '#f44336',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  passwordButtonGroup: {
    display: 'flex',
    gap: '15px',
    marginTop: '10px'
  },
  savePasswordButton: {
    flex: 1,
    padding: '12px',
    background: '#4caf50',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  cancelPasswordButton: {
    padding: '12px 24px',
    background: '#9e9e9e',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  }
};

export default Profile;