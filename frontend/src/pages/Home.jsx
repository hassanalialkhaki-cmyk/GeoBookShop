import React, { useEffect, useState } from 'react';
import { useSnackbar } from 'notistack';
import Spinner from '../components/Spinner';
import ApiServiceFactory from '../components/apiServiceFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import BookDataService from '../components/bookDataService';
import { BookDisplayFactory } from '../components/bookDisplayFactory';
import { PageLayoutFactory } from '../components/pageLayoutFactory';

const Home = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showType, setShowType] = useState('table');
  const [showWelcome, setShowWelcome] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  // Create services/
  const apiService = ApiServiceFactory.createService('books');
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);
  const dataService = new BookDataService(apiService, notifier);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async (filters = {}) => {
    setLoading(true);
    const result = await dataService.fetchBooks(filters);
    setLoading(false);

    if (result.success) {
      setBooks(result.data);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLoading(true);
      const result = await dataService.searchBooks(searchQuery);
      setLoading(false);

      if (result.success) {
        setBooks(result.data);
        notifier.info(`Found ${result.data.length} books`);
      }
    } else {
      fetchBooks();
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    fetchBooks();
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Hero Section */}
      {PageLayoutFactory.createLayout('hero', {
        title: 'Welcome to the Book Store',
        subtitle: 'Explore your favorite books here!',
        showWelcome
      })}

      {/* Search Bar */}
      <div className="mb-6">
        <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl mx-auto">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search books by title, author..."
            className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="px-6 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
          >
            Search
          </button>
          {searchQuery && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="px-6 py-2 bg-gray-400 text-white rounded-lg hover:bg-gray-500 transition-colors"
            >
              Clear
            </button>
          )}
        </form>
      </div>

      {/* View Toggle */}
      {PageLayoutFactory.createLayout('viewToggle', {
        currentView: showType,
        onViewChange: setShowType,
        views: ['table', 'card', 'list']
      })}

      {/* Page Header */}
      {PageLayoutFactory.createLayout('header', {
        title: `Books List (${books.length})`,
        showAddButton: true,
        addButtonLink: '/books/create'
      })}

      {/* Books Display */}
      {loading ? (
        <Spinner />
      ) : books.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl text-gray-600">No books found</p>
          <p className="text-gray-500 mt-2">Try adjusting your search or add a new book</p>
        </div>
      ) : (
        BookDisplayFactory.createDisplay(showType, { books })
      )}

      {/* Footer Stats */}
      <div className="mt-8 text-center text-gray-600">
        <p>Showing {books.length} book{books.length !== 1 ? 's' : ''}</p>
      </div>
    </div>
  );
};

export default Home;