import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import BackButton from '../components/BackButton';
import Spinner from '../components/Spinner';
import ApiServiceFactory from '../components/apiServiceFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import BookDataService from '../components/bookDataService';
import { BookDisplayFactory } from '../components/bookDisplayFactory';

const ShowBook = () => {
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  // Create services
  const apiService = ApiServiceFactory.createService('books');
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);
  const dataService = new BookDataService(apiService, notifier);

  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      const result = await dataService.fetchBook(id);
      setLoading(false);

      if (result.success) {
        setBook(result.data);
      } else {
        // Navigate back if book not found
        setTimeout(() => navigate('/'), 2000);
      }
    };

    fetchBook();
  }, [id]);

  return (
    <div className='p-4'>
      <BackButton />
      <h1 className='text-3xl my-4 font-bold text-gray-800'>Book Details</h1>
      {loading ? (
        <Spinner />
      ) : book ? (
        BookDisplayFactory.createDisplay('detail', { book })
      ) : (
        <div className='text-center text-gray-600 mt-8'>
          <p>Book not found</p>
        </div>
      )}
    </div>
  );
};

export default ShowBook;