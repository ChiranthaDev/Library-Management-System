import React, { useState, useEffect } from 'react';
import { fetchMembers, createMember, updateMember, deleteMember } from '../utils/api';
import '../styles/Members.css';

const Members = () => {
  const [members, setMembers] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [currentMember, setCurrentMember] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    membership_date: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Mock sample members data
  const mockMembers = [
    { id: 1, name: 'Alice Johnson', address: '123 Main St', phone: '0712345678', membership_date: '2026-03-03' },
    { id: 2, name: 'Bob Smith', address: '456 Oak Ave', phone: '0719876543', membership_date: '2026-03-03' },
    { id: 3, name: 'Carol Lee', address: '789 Pine Rd', phone: '0715551234', membership_date: '2026-03-03' },
    { id: 4, name: 'David Kim', address: '321 Elm St', phone: '0712223334', membership_date: '2026-03-03' },
    { id: 5, name: 'Eva Wang', address: '654 Maple Blvd', phone: '0713334445', membership_date: '2026-03-03' },
    { id: 6, name: 'Frank Jones', address: '987 Cedar Ln', phone: '0714445556', membership_date: '2026-03-03' },
    { id: 7, name: 'Grace Chen', address: '159 Spruce Ct', phone: '0715556667', membership_date: '2026-03-03' },
    { id: 8, name: 'Henry Liu', address: '753 Birch Dr', phone: '0716667778', membership_date: '2026-03-03' },
    { id: 9, name: 'Ivy Patel', address: '258 Willow Way', phone: '0717778889', membership_date: '2026-03-03' },
    { id: 10, name: 'Jack Brown', address: '147 Aspen Pl', phone: '0718889990', membership_date: '2026-03-03' }
  ];


  // Fetch members from backend
  const fetchMembersData = async () => {
    try {
      setLoading(true);
      const data = await fetchMembers();
      
      if (data.members && data.members.length > 0) {
        // Map the database fields to component fields
        const mappedMembers = data.members.map(member => ({
          id: member.id,
          name: member.name,
          address: member.address,
          phone: member.phone,
          membership_date: member.membership_date
        }));
        setMembers(mappedMembers);
      } else {
        // Use mock data if API returns empty
        setMembers(mockMembers);
      }
    } catch (err) {
      // Use mock data on error
      setMembers(mockMembers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembersData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddMember = () => {
    setCurrentMember(null);
    setFormData({
      name: '',
      address: '',
      phone: '',
      membership_date: ''
    });
    setShowAddForm(true);
  };

  const handleEditMember = (member) => {
    setCurrentMember(member);
    setFormData({
      name: member.name,
      address: member.address,
      phone: member.phone,
      membership_date: member.membership_date
    });
    setShowEditForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const memberData = {
        name: formData.name,
        address: formData.address,
        phone: formData.phone,
        membership_date: formData.membership_date
      };
      
      if (currentMember) {
        // Edit existing member
        const data = await updateMember(undefined, currentMember.id, memberData);
      
        if (data.message) {
          await fetchMembersData(); // Refresh the member list
        } else {
          setError('Failed to update member');
          return;
        }
      } else {
        // Add new member
        const data = await createMember(undefined, memberData);
      
        if (data.message) {
          await fetchMembersData(); // Refresh the member list
        } else {
          setError('Failed to add member');
          return;
        }
      }
      
      // Reset form
      setFormData({
        name: '',
        address: '',
        phone: '',
        membership_date: ''
      });
      setShowAddForm(false);
      setShowEditForm(false);
    } catch (err) {
      setError('Error saving member: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const data = await deleteMember(undefined, id);
      
      if (data.message) {
        await fetchMembersData(); // Refresh the member list
      } else {
        setError('Failed to delete member');
      }
    } catch (err) {
      setError('Error deleting member: ' + err.message);
    }
  };

  const filteredMembers = members.filter(member => {
    const matchesSearch = 
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (member.address && member.address.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (member.phone && member.phone.includes(searchTerm));
    
    const matchesDate = dateFilter ? member.membership_date && member.membership_date.includes(dateFilter) : true;
    
    return matchesSearch && matchesDate;
  });

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Members Management</h2>
        <button 
          onClick={handleAddMember}
          className="btn btn-primary"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Member
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {/* Search and Filters */}
      <div className="filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search members..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            placeholder="Filter by date"
          />
        </div>
      </div>

      {/* Members Table */}
      {loading ? (
        <div className="loading">Loading members...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Address</th>
                <th>Phone</th>
                <th>Membership Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length > 0 ? (
                filteredMembers.map(member => (
                  <tr key={member.id}>
                    <td>{member.name}</td>
                    <td>{member.address || 'N/A'}</td>
                    <td>{member.phone || 'N/A'}</td>
                    <td>{member.membership_date}</td>
                    <td>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => handleEditMember(member)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => handleDelete(member.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="no-data">
                    No members found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Member Modal */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add New Member</h3>
              <button 
                className="close-btn"
                onClick={() => setShowAddForm(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Address:</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Phone:</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Membership Date:</label>
                  <input
                    type="date"
                    name="membership_date"
                    value={formData.membership_date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowAddForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {showEditForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Edit Member</h3>
              <button 
                className="close-btn"
                onClick={() => setShowEditForm(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name:</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Address:</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Phone:</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Membership Date:</label>
                  <input
                    type="date"
                    name="membership_date"
                    value={formData.membership_date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowEditForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Update Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Members;