import React, { useState, useEffect } from 'react';
const API_URL = "https://projectfsd.onrender.com";

export default function App() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState('student'); // 'student' | 'admin'
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    category: 'Lab Equipment',
    location: '',
    studentName: '',
    description: '',
  });

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await fetch('https://projectfsd.onrender.com/api/tickets');
      const data = await res.json();
      setTickets(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('https://projectfsd.onrender.com/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Failed to submit ticket');
      const created = await res.json();
      setTickets([created, ...tickets]);
      setFormData({
        title: '',
        category: 'Lab Equipment',
        location: '',
        studentName: formData.studentName,
        description: '',
      });
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const handleRoleToggle = (targetRole) => {
    if (targetRole === 'admin') {
      if (role === 'admin') return;
      setShowAdminModal(true);
    } else {
      setRole('student');
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPassword === 'admin123') {
      setRole('admin');
      setShowAdminModal(false);
      setAdminPassword('');
    } else {
      alert('Incorrect passkey! Hint: admin123');
    }
  };

  const handleStatusChange = async (id, status) => {
    if (role !== 'admin') return;

    try {
      const res = await fetch(`https://projectfsd.onrender.com/api/tickets/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, role }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to update status');
      }

      const updated = await res.json();
      setTickets(tickets.map((t) => (t._id === id ? updated : t)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (role !== 'admin') return;
    if (!window.confirm('Are you sure you want to permanently delete this ticket?')) return;

    try {
      const res = await fetch(`https://projectfsd.onrender.com/api/tickets/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error('Failed to delete ticket');
      setTickets(tickets.filter((t) => t._id !== id));
    } catch (err) {
      alert('Error: ' + err.message);
    }
  };

  const filteredTickets = tickets.filter((t) => {
    const matchesCategory = filterCategory === 'All' || t.category === filterCategory;
    const matchesStatus = filterStatus === 'All' || t.status === filterStatus;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.location && t.location.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesStatus && matchesSearch;
  });

  return (
    <div>
      {/* Top Navbar */}
      <header className="navbar">
        <div className="nav-content">
          <div className="brand">
            <div className="brand-icon">C</div>
            <div>
              <div className="brand-title">CivicDesk</div>
              <div className="brand-sub">Campus Grievance & Triage Portal</div>
            </div>
          </div>

          <div className="role-switcher">
            <button
              className={`role-btn ${role === 'student' ? 'active' : ''}`}
              onClick={() => handleRoleToggle('student')}
            >
              Student Portal
            </button>
            <button
              className={`role-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => handleRoleToggle('admin')}
            >
              {role === 'admin' ? 'Admin Login ⚡' : 'Admin Login 🔒'}
            </button>
            {role === 'admin' && (
              <button
                className="logout-btn"
                onClick={() => setRole('student')}
              >
                Log Out
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Admin Login Modal */}
      {showAdminModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '22px' }}>🔐</span>
              <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Administrator Access</h3>
            </div>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '18px' }}>
              Enter your campus authority passkey to unlock status triage and record management. (Demo key: <strong>admin123</strong>)
            </p>
            <form onSubmit={handleAdminLogin}>
              <input
                type="password"
                className="form-input"
                placeholder="Enter admin passkey..."
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                autoFocus
                required
                style={{ marginBottom: '18px' }}
              />
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="role-btn"
                  onClick={() => {
                    setShowAdminModal(false);
                    setAdminPassword('');
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn" style={{ width: 'auto' }}>
                  Unlock Admin Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="container">
        {/* Admin Mode Context Banner */}
        {role === 'admin' && (
          <div className="admin-banner">
            <div>
              <h3>⚡ Administrator Triage Mode Active</h3>
              <p>Student submission form is hidden. You have full privileges to update ticket statuses or remove resolved/invalid records.</p>
            </div>
            <button className="logout-btn" onClick={() => setRole('student')}>
              Exit Admin Mode
            </button>
          </div>
        )}

        {/* Live Metrics Cards */}
        <section className="stats-grid">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Grievances</div>
              <div className="stat-value">{tickets.length}</div>
            </div>
            <div className="stat-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>📋</div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Pending Review</div>
              <div className="stat-value" style={{ color: '#d97706' }}>
                {tickets.filter((t) => t.status === 'Pending').length}
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>⏳</div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">In Progress</div>
              <div className="stat-value" style={{ color: '#0284c7' }}>
                {tickets.filter((t) => t.status === 'In Progress').length}
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#e0f2fe', color: '#0284c7' }}>🔧</div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Resolved</div>
              <div className="stat-value" style={{ color: '#16a34a' }}>
                {tickets.filter((t) => t.status === 'Resolved').length}
              </div>
            </div>
            <div className="stat-icon" style={{ background: '#dcfce7', color: '#16a34a' }}>✅</div>
          </div>
        </section>

        {/* Main Workspace: Student View shows Form + Feed | Admin View shows Full-Width Triage Grid */}
        <div className={`main-grid ${role === 'admin' ? 'admin-full' : ''}`}>
          {role !== 'admin' && (
            <aside className="form-card">
              <h2 className="form-title">Report an Issue</h2>
              <p className="form-desc">Submit a campus infrastructure or facility grievance.</p>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Student Name</label>
                  <input
                    type="text"
                    name="studentName"
                    className="form-input"
                    placeholder="e.g. Faizan Patel"
                    value={formData.studentName}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Issue Title</label>
                  <input
                    type="text"
                    name="title"
                    className="form-input"
                    placeholder="e.g. Projector flickering in Room 302"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <select
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="Lab Equipment">Lab Equipment</option>
                    <option value="Classroom Infrastructure">Classroom Infrastructure</option>
                    <option value="Hostel Facility">Hostel Facility</option>
                    <option value="Library">Library</option>
                    <option value="Campus Wi-Fi">Campus Wi-Fi</option>
                    <option value="General">General</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Location / Block</label>
                  <input
                    type="text"
                    name="location"
                    className="form-input"
                    placeholder="e.g. Computer Lab 2, Floor 1"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Detailed Description</label>
                  <textarea
                    name="description"
                    className="form-textarea"
                    placeholder="Describe the problem clearly so maintenance can act..."
                    value={formData.description}
                    onChange={handleChange}
                    required
                  />
                </div>
                <button type="submit" className="submit-btn">
                  Submit Grievance →
                </button>
              </form>
            </aside>
          )}

          {/* Ticket Feed / Triage Board */}
          <section>
            <div className="feed-header">
              <h2 className="feed-title">
                {role === 'admin' ? 'All Campus Tickets (Admin Control)' : 'Live Grievance Feed'}
              </h2>

              <div className="filter-controls">
                <input
                  type="text"
                  className="form-input"
                  style={{ width: '200px', padding: '8px 12px' }}
                  placeholder="Search tickets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />

                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '8px 12px' }}
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>

                <select
                  className="form-select"
                  style={{ width: 'auto', padding: '8px 12px' }}
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  <option value="Lab Equipment">Lab Equipment</option>
                  <option value="Classroom Infrastructure">Classroom</option>
                  <option value="Hostel Facility">Hostel</option>
                  <option value="Library">Library</option>
                  <option value="Campus Wi-Fi">Wi-Fi</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="empty-state">Loading campus records...</div>
            ) : filteredTickets.length === 0 ? (
              <div className="empty-state">
                <p style={{ fontWeight: 600, fontSize: '15px', color: '#334155' }}>No tickets match your filters</p>
                <p style={{ fontSize: '13px', marginTop: '4px' }}>Try clearing the search bar or changing category/status filters.</p>
              </div>
            ) : (
              <div className="ticket-list">
                {filteredTickets.map((ticket) => (
                  <article key={ticket._id} className="ticket-card">
                    <div>
                      <div className="ticket-top">
                        <div>
                          <div className="badges-row">
                            <span className="badge-category">{ticket.category}</span>
                            <span
                              className={`badge ${
                                ticket.status === 'Resolved'
                                  ? 'badge-resolved'
                                  : ticket.status === 'In Progress'
                                  ? 'badge-inprogress'
                                  : 'badge-pending'
                              }`}
                            >
                              ● {ticket.status}
                            </span>
                          </div>
                          <h3 className="ticket-title">{ticket.title}</h3>
                        </div>

                        {role === 'admin' ? (
                          <div className="admin-actions">
                            <select
                              className="status-dropdown"
                              value={ticket.status}
                              onChange={(e) => handleStatusChange(ticket._id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                            <button
                              className="delete-btn"
                              onClick={() => handleDelete(ticket._id)}
                            >
                              Delete
                            </button>
                          </div>
                        ) : (
                          <span className="readonly-pill">🔒 Read-Only</span>
                        )}
                      </div>

                      <p className="ticket-desc">{ticket.description}</p>
                    </div>

                    <footer className="ticket-meta">
                      <span>👤 {ticket.studentName}</span>
                      {ticket.location && <span>📍 {ticket.location}</span>}
                      <span style={{ marginLeft: 'auto' }}>
                        🕒 {new Date(ticket.createdAt).toLocaleDateString()}
                      </span>
                    </footer>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}