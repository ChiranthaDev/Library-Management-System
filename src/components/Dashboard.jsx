import React, { useState, useEffect } from 'react';
import { fetchDashboardStats, fetchRecentTransactions, fetchOverdueBooks } from '../utils/api';
import '../styles/Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    borrowedBooks: 0,
    overdueBooks: 0,
    totalTransactions: 0,
    totalFines: 0
  });

  const [recentTransactions, setRecentTransactions] = useState([]);
  const [overdueBooksList, setOverdueBooksList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Mock sample data
  const mockStats = {
    totalBooks: 10,
    totalMembers: 10,
    borrowedBooks: 7,
    overdueBooks: 2,
    totalTransactions: 15,
    totalFines: 5000
  };

  const mockTransactions = [
    { id: 1, member_name: 'Alice Johnson', book_title: '1984', borrow_date: '2026-02-20', due_date: '2026-03-06', return_date: null },
    { id: 2, member_name: 'Bob Smith', book_title: 'To Kill a Mockingbird', borrow_date: '2026-02-25', due_date: '2026-03-11', return_date: null },
    { id: 3, member_name: 'Carol Lee', book_title: 'The Great Gatsby', borrow_date: '2026-02-28', due_date: '2026-03-14', return_date: null }
  ];

  const mockOverdue = [
    { book: 'Moby Dick', member: 'David Kim', dueDate: '2026-02-15', fine: 'LKR 180' },
    { book: 'Pride and Prejudice', member: 'Eva Wang', dueDate: '2026-02-20', fine: 'LKR 130' }
  ];


  // Fetch dashboard stats from backend
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch all dashboard data in parallel
      const [statsData, recentData, overdueData] = await Promise.all([
        fetchDashboardStats(),
        fetchRecentTransactions(),
        fetchOverdueBooks()
      ]);
      
      if (statsData && statsData.totalBooks !== undefined) {
        setStats(statsData);
      } else {
        setStats(mockStats);
      }
      
      if (recentData && recentData.recentTransactions) {
        setRecentTransactions(recentData.recentTransactions);
      } else {
        setRecentTransactions(mockTransactions);
      }
      
      if (overdueData && overdueData.overdueBooks) {
        setOverdueBooksList(overdueData.overdueBooks);
      } else {
        setOverdueBooksList(mockOverdue);
      }
    } catch (err) {
      // Use mock data on error
      setStats(mockStats);
      setRecentTransactions(mockTransactions);
      setOverdueBooksList(mockOverdue);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div>
      <h2 className="page-title">Dashboard</h2>
      
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}

      {loading && (
        <div className="loading">
          Loading dashboard data...
        </div>
      )}

      {/* Stats Cards */}
      <div className="dashboard-grid">
        <div className="stat-card blue">
          <div className="stat-card-header">
            <div>
              <p className="stat-card-title">Total Books</p>
              <p className="stat-card-value">{stats.totalBooks}</p>
            </div>
            <div className="stat-card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="stat-card green">
          <div className="stat-card-header">
            <div>
              <p className="stat-card-title">Total Members</p>
              <p className="stat-card-value">{stats.totalMembers}</p>
            </div>
            <div className="stat-card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="stat-card yellow">
          <div className="stat-card-header">
            <div>
              <p className="stat-card-title">Borrowed Books</p>
              <p className="stat-card-value">{stats.borrowedBooks}</p>
            </div>
            <div className="stat-card-icon">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="additional-stats">
        <div className="additional-stat-card">
          <h3 className="additional-stat-title">Total Transactions</h3>
          <p className="additional-stat-value">{stats.totalTransactions}</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="content-card">
        <div className="card-header">
          <h3 className="card-title">Recent Activity</h3>
          <button className="view-all-btn">View All</button>
        </div>
        <div className="activity-list">
          {recentTransactions.map((transaction) => (
            <div key={transaction.id} className="activity-item">
              <div className="activity-icon">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="activity-content">
                <p className="activity-text">
                  {transaction.member} <span>{transaction.action}</span> "{transaction.book}"
                </p>
                <p className="activity-date">{transaction.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;