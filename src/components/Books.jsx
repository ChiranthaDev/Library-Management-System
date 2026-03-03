import React, { useState, useEffect } from 'react';
import { fetchBooks, createBook, updateBook, deleteBook } from '../utils/api';
import '../styles/Books.css';

const Books = () => {
  const [books, setBooks] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [currentBook, setCurrentBook] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    category: '',
    available_copies: 1,
    total_copies: 1
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Mock sample books data
  const mockBooks = [
    { id: 1, title: 'The Adventures of Tom Sawyer', author: 'Mark Twain', isbn: '9780143039563', category: 'Fiction', available_copies: 5, total_copies: 5 },
    { id: 2, title: '1984', author: 'George Orwell', isbn: '9780451524935', category: 'Dystopian', available_copies: 4, total_copies: 4 },
    { id: 3, title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061120084', category: 'Classic', available_copies: 6, total_copies: 6 },
    { id: 4, title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', category: 'Classic', available_copies: 3, total_copies: 3 },
    { id: 5, title: 'Moby Dick', author: 'Herman Melville', isbn: '9781503280786', category: 'Adventure', available_copies: 2, total_copies: 2 },
    { id: 6, title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '9780141040349', category: 'Romance', available_copies: 7, total_copies: 7 },
    { id: 7, title: 'War and Peace', author: 'Leo Tolstoy', isbn: '9780199232765', category: 'Historical', available_copies: 1, total_copies: 1 },
    { id: 8, title: 'The Hobbit', author: 'J.R.R. Tolkien', isbn: '9780547928227', category: 'Fantasy', available_copies: 8, total_copies: 8 },
    { id: 9, title: 'Harry Potter and the Sorcerer\'s Stone', author: 'J.K. Rowling', isbn: '9780590353427', category: 'Fantasy', available_copies: 10, total_copies: 10 },
    { id: 10, title: 'The Catcher in the Rye', author: 'J.D. Salinger', isbn: '9780316769488', category: 'Classic', available_copies: 4, total_copies: 4 }
  ];

  // Fetch books from backend
  const fetchBooksData = async () => {
    try {
      setLoading(true);
      const data = await fetchBooks();
      
      if (data.books && data.books.length > 0) {
        // Map the database fields to component fields
        const mappedBooks = data.books.map(book => ({
          id: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          category: book.category,
          available_copies: book.available_copies,
          total_copies: book.total_copies
        }));
        setBooks(mappedBooks);
      } else {
        // Use mock data if API returns empty
        setBooks(mockBooks);
      }
    } catch (err) {
      // Use mock data on error
      setBooks(mockBooks);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooksData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddBook = () => {
    setCurrentBook(null);
    setFormData({
      title: '',
      author: '',
      isbn: '',
      category: '',
      available_copies: 1,
      total_copies: 1
    });
    setShowAddForm(true);
  };

  const handleEditBook = (book) => {
    setCurrentBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      available_copies: book.available_copies,
      total_copies: book.total_copies
    });
    setShowEditForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const bookData = {
        title: formData.title,
        author: formData.author,
        isbn: formData.isbn,
        category: formData.category,
        available_copies: parseInt(formData.available_copies),
        total_copies: parseInt(formData.total_copies)
      };
      
      if (currentBook) {
        // Edit existing book
        const data = await updateBook(undefined, currentBook.id, bookData);
        
        if (data.message) {
          await fetchBooksData(); // Refresh the book list
        } else {
          setError('Failed to update book');
          return;
        }
      } else {
        // Add new book
        const data = await createBook(undefined, bookData);
        
        if (data.message) {
          await fetchBooksData(); // Refresh the book list
        } else {
          setError('Failed to add book');
          return;
        }
      }
      
      // Reset form
      setFormData({
        title: '',
        author: '',
        isbn: '',
        category: '',
        available_copies: 1,
        total_copies: 1
      });
      setShowAddForm(false);
      setShowEditForm(false);
    } catch (err) {
      setError('Error saving book: ' + err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      const data = await deleteBook(undefined, id);
      
      if (data.message) {
        await fetchBooksData(); // Refresh the book list
      } else {
        setError('Failed to delete book');
      }
    } catch (err) {
      setError('Error deleting book: ' + err.message);
    }
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = 
      book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (book.isbn && book.isbn.includes(searchTerm));
    
    const matchesCategory = categoryFilter ? book.category === categoryFilter : true;
    
    const matchesAvailability = availabilityFilter 
      ? availabilityFilter === 'available' 
        ? book.available_copies > 0 
        : book.available_copies === 0
      : true;
    
    return matchesSearch && matchesCategory && matchesAvailability;
  });

  const categories = [...new Set(books.map(book => book.category).filter(Boolean))];

  return (
    <div className="books-container">
      <div className="books-header">
        <h2>Books Management</h2>
        <button className="btn btn-primary" onClick={handleAddBook}>
          Add New Book
        </button>
      </div>

      {/* Search and Filters */}
      <div className="books-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search books..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-group">
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
          
          <select 
            value={availabilityFilter} 
            onChange={(e) => setAvailabilityFilter(e.target.value)}
          >
            <option value="">All Availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>
        </div>
      </div>

      {/* Books Table */}
      {loading ? (
        <div className="loading">Loading books...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="books-table-container">
          <table className="books-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>ISBN</th>
                <th>Category</th>
                <th>Availability</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBooks.length > 0 ? (
                filteredBooks.map(book => (
                  <tr key={book.id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.isbn || 'N/A'}</td>
                    <td>{book.category || 'N/A'}</td>
                    <td>
                      <span className={`status ${book.available_copies > 0 ? 'available' : 'unavailable'}`}>
                        {book.available_copies} / {book.total_copies}
                      </span>
                    </td>
                    <td>
                      <button 
                        className="btn btn-secondary"
                        onClick={() => handleEditBook(book)}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger"
                        onClick={() => handleDelete(book.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No books found matching your criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Book Modal */}
      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add New Book</h3>
              <button 
                className="close-btn"
                onClick={() => setShowAddForm(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title:</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Author:</label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>ISBN:</label>
                  <input
                    type="text"
                    name="isbn"
                    value={formData.isbn}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Category:</label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Available Copies:</label>
                  <input
                    type="number"
                    name="available_copies"
                    value={formData.available_copies}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Total Copies:</label>
                  <input
                    type="number"
                    name="total_copies"
                    value={formData.total_copies}
                    onChange={handleInputChange}
                    min="1"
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
                  Add Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Book Modal */}
      {showEditForm && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Edit Book</h3>
              <button 
                className="close-btn"
                onClick={() => setShowEditForm(false)}
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title:</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Author:</label>
                <input
                  type="text"
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>ISBN:</label>
                  <input
                    type="text"
                    name="isbn"
                    value={formData.isbn}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="form-group">
                  <label>Category:</label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Available Copies:</label>
                  <input
                    type="number"
                    name="available_copies"
                    value={formData.available_copies}
                    onChange={handleInputChange}
                    min="0"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Total Copies:</label>
                  <input
                    type="number"
                    name="total_copies"
                    value={formData.total_copies}
                    onChange={handleInputChange}
                    min="1"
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
                  Update Book
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Books;