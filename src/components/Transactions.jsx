import React, { useState, useEffect } from 'react';
import { 
  fetchTransactions as fetchTransactionsAPI, 
  fetchBooks as fetchBooksAPI, 
  fetchMembers as fetchMembersAPI,
  fetchOverdueBooks as fetchOverdueBooksAPI,
  createTransaction,
  returnBook,
  deleteTransaction
} from '../utils/api';
import '../styles/Transactions.css';
import BorrowBook from './BorrowBook';
import ReturnBook from './ReturnBook';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showBorrowForm, setShowBorrowForm] = useState(false);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [overdueBooks, setOverdueBooks] = useState([]);

  // Mock sample data
  const mockTransactionsData = [
    { id: 1, member_id: 1, member_name: 'Alice Johnson', book_id: 2, book_title: '1984', borrow_date: '2026-02-20', due_date: '2026-03-06', return_date: null },
    { id: 2, member_id: 2, member_name: 'Bob Smith', book_id: 3, book_title: 'To Kill a Mockingbird', borrow_date: '2026-02-25', due_date: '2026-03-11', return_date: null },
    { id: 3, member_id: 3, member_name: 'Carol Lee', book_id: 4, book_title: 'The Great Gatsby', borrow_date: '2026-02-28', due_date: '2026-03-14', return_date: null },
    { id: 4, member_id: 4, member_name: 'David Kim', book_id: 5, book_title: 'Moby Dick', borrow_date: '2026-02-15', due_date: '2026-03-01', return_date: null },
    { id: 5, member_id: 5, member_name: 'Eva Wang', book_id: 6, book_title: 'Pride and Prejudice', borrow_date: '2026-02-20', due_date: '2026-03-06', return_date: null },
    { id: 6, member_id: 1, member_name: 'Alice Johnson', book_id: 7, book_title: 'War and Peace', borrow_date: '2026-02-10', due_date: '2026-02-24', return_date: '2026-02-25' },
    { id: 7, member_id: 2, member_name: 'Bob Smith', book_id: 1, book_title: 'The Adventures of Tom Sawyer', borrow_date: '2026-01-20', due_date: '2026-02-06', return_date: '2026-02-07' }
  ];

  const mockBooksData = [
    { id: 1, title: 'The Adventures of Tom Sawyer', available_copies: 5 },
    { id: 2, title: '1984', available_copies: 4 },
    { id: 3, title: 'To Kill a Mockingbird', available_copies: 6 },
    { id: 4, title: 'The Great Gatsby', available_copies: 3 },
    { id: 5, title: 'Moby Dick', available_copies: 2 }
  ];

  const mockMembersData = [
    { id: 1, name: 'Alice Johnson' },
    { id: 2, name: 'Bob Smith' },
    { id: 3, name: 'Carol Lee' },
    { id: 4, name: 'David Kim' },
    { id: 5, name: 'Eva Wang' }
  ];


  // Fetch transactions from backend
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const data = await fetchTransactionsAPI();
      
      if (data.transactions && data.transactions.length > 0) {
        // Map the database fields to component fields
        const mappedTransactions = data.transactions.map(transaction => ({
          id: transaction.id,
          memberId: transaction.member_id,
          memberName: transaction.member_name,
          bookId: transaction.book_id,
          bookTitle: transaction.book_title,
          borrowDate: transaction.borrow_date,
          dueDate: transaction.due_date,
          returnDate: transaction.return_date
        }));
        setTransactions(mappedTransactions);
      } else {
        // Use mock data if API returns empty
        setTransactions(mockTransactionsData);
      }
    } catch (err) {
      // Use mock data on error
      setTransactions(mockTransactionsData);
    } finally {
      setLoading(false);
    }
  };

  // Fetch books from backend
  const fetchBooks = async () => {
    try {
      const data = await fetchBooksAPI();
      if (data.books && data.books.length > 0) {
        setBooks(data.books);
      } else {
        setBooks(mockBooksData);
      }
    } catch (err) {
      setBooks(mockBooksData);
    }
  };

  // Fetch members from backend
  const fetchMembers = async () => {
    try {
      const data = await fetchMembersAPI();
      if (data.members && data.members.length > 0) {
        setMembers(data.members);
      } else {
        setMembers(mockMembersData);
      }
    } catch (err) {
      setMembers(mockMembersData);
    }
  };

  // Fetch overdue books from backend
  const fetchOverdueBooks = async () => {
    try {
      const data = await fetchOverdueBooksAPI();
      if (data.overdueBooks) {
        setOverdueBooks(data.overdueBooks);
      } else {
        const localOverdue = transactions.filter(transaction => 
          !transaction.returnDate && isOverdue(transaction.dueDate, null)
        ).slice(0, 5).map(transaction => ({
          id: transaction.id,
          member: transaction.memberName,
          book: transaction.bookTitle,
          dueDate: transaction.dueDate,
          fine: `LKR ${calculateFine(transaction.dueDate, null)}`
        }));
        setOverdueBooks(localOverdue);
      }
    } catch (err) {
      const localOverdue = transactions.filter(transaction => 
        !transaction.returnDate && isOverdue(transaction.dueDate, null)
      ).slice(0, 5).map(transaction => ({
        id: transaction.id,
        member: transaction.memberName,
        book: transaction.bookTitle,
        dueDate: transaction.dueDate,
        fine: `LKR ${calculateFine(transaction.dueDate, null)}`
      }));
      setOverdueBooks(localOverdue);
    }
  };

  useEffect(() => {
    fetchTransactions();
    fetchBooks();
    fetchMembers();
  }, []);

  useEffect(() => {
    if (transactions.length > 0) {
      fetchOverdueBooks();
    }
  }, [transactions.length]);

  const handleBorrowSubmit = async (borrowFormData) => {
    try {
      const transactionData = {
        member_id: parseInt(borrowFormData.memberId),
        book_id: parseInt(borrowFormData.bookId),
        borrow_date: borrowFormData.borrowDate,
        due_date: borrowFormData.dueDate
      };

      const data = await createTransaction(undefined, transactionData);

      if (data.message) {
        // Refresh transactions list
        await fetchTransactions();
        await fetchOverdueBooks();
        setShowBorrowForm(false);
      } else {
        setError('Failed to create transaction: ' + data.message);
      }
    } catch (err) {
      setError('Error creating transaction: ' + err.message);
    }
  };

  const handleReturnSubmit = async (returnFormData) => {
    try {
      const returnData = {
        return_date: returnFormData.returnDate || new Date().toISOString().split('T')[0],
        fine_amount: returnFormData.fineAmount || 0
      };

      const data = await returnBook(undefined, returnFormData.transactionId, returnData);

      if (data.message) {
        // Refresh transactions list
        await fetchTransactions();
        await fetchOverdueBooks();
        setShowReturnForm(false);
      } else {
        setError('Failed to return book: ' + data.message);
      }
    } catch (err) {
      setError('Error returning book: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const data = await deleteTransaction(undefined, id);
      
      if (data.message) {
        // Refresh transactions list
        await fetchTransactions();
        await fetchOverdueBooks();
      } else {
        setError('Failed to delete transaction: ' + data.message);
      }
    } catch (err) {
      setError('Error deleting transaction: ' + err.message);
    }
  };

  // Check if a book is overdue
  const isOverdue = (dueDate, returnDate) => {
    if (returnDate) return false;
    const today = new Date();
    const due = new Date(dueDate);
    return due < today;
  };

  // Calculate fine amount (LKR 10 per day overdue)
  const calculateFine = (dueDate, returnDate) => {
    if (returnDate) return 0;
    const today = new Date();
    const due = new Date(dueDate);
    if (due >= today) return 0;
    
    const diffTime = Math.abs(today - due);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays * 10; // LKR 10 per day
  };

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = 
      (transaction.memberName && transaction.memberName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (transaction.bookTitle && transaction.bookTitle.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter 
      ? statusFilter === 'returned' 
        ? transaction.returnDate 
        : !transaction.returnDate
      : true;
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Transactions</h2>
        <div className="action-buttons">
          <button 
            onClick={() => setShowBorrowForm(true)}
            className="btn btn-primary"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Borrow Book
          </button>
          <button 
            onClick={() => setShowReturnForm(true)}
            className="btn btn-secondary"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Return Book
          </button>
        </div>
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
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Status</option>
            <option value="borrowed">Borrowed</option>
            <option value="returned">Returned</option>
          </select>
        </div>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div className="loading">Loading transactions...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Book</th>
                <th>Borrow Date</th>
                <th>Due Date</th>
                <th>Return Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map(transaction => (
                  <tr key={transaction.id}>
                    <td>{transaction.memberName}</td>
                    <td>{transaction.bookTitle}</td>
                    <td>{transaction.borrowDate}</td>
                    <td>{transaction.dueDate}</td>
                    <td>{transaction.returnDate || 'N/A'}</td>
                    <td>
                      <span className={`status ${transaction.returnDate ? 'returned' : isOverdue(transaction.dueDate, transaction.returnDate) ? 'overdue' : 'borrowed'}`}>
                        {transaction.returnDate ? 'Returned' : isOverdue(transaction.dueDate, transaction.returnDate) ? 'Overdue' : 'Borrowed'}
                      </span>
                    </td>
                    <td>
                      {!transaction.returnDate && (
                        <button 
                          className="btn btn-secondary"
                          onClick={() => {
                            setShowReturnForm(true);
                            // Pass transaction data to return form
                          }}
                        >
                          Return
                        </button>
                      )}
                      <button 
                        className="btn btn-danger"
                        onClick={() => handleDelete(transaction.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Borrow Book Modal */}
      {showBorrowForm && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3>Borrow Book</h3>
              <button 
                className="close-btn"
                onClick={() => setShowBorrowForm(false)}
              >
                &times;
              </button>
            </div>
            <BorrowBook 
              books={books}
              members={members}
              onSubmit={handleBorrowSubmit}
              onCancel={() => setShowBorrowForm(false)}
            />
          </div>
        </div>
      )}

      {/* Return Book Modal */}
      {showReturnForm && (
        <div className="modal-overlay">
          <div className="modal modal-lg">
            <div className="modal-header">
              <h3>Return Book</h3>
              <button 
                className="close-btn"
                onClick={() => setShowReturnForm(false)}
              >
                &times;
              </button>
            </div>
            <ReturnBook 
              transactions={transactions.filter(t => !t.returnDate)}
              onSubmit={handleReturnSubmit}
              onCancel={() => setShowReturnForm(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;