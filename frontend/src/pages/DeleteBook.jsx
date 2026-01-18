import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import BackButton from '../components/BackButton';
import Spinner from '../components/Spinner';
import ApiServiceFactory from '../components/apiServiceFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import BookOperationFactory from '../components/bookOperationFactory';
import { ConfirmationDialogFactory } from '../components/confirmationDialogFactory';

const DeleteBook = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const { enqueueSnackbar } = useSnackbar();

  // Create services using factories
  const apiService = ApiServiceFactory.createService('books');
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);
  
  // Create delete operation
  const deleteOperation = BookOperationFactory.createOperation('delete', {
    apiService,
    notifier,
    navigate
  });

  const handleDeleteBook = async () => {
    setLoading(true);
    await deleteOperation.execute(id);
    setLoading(false);
  };

  const handleCancel = () => {
    navigate('/');
  };

  return (
    <div className='p-4'>
      <BackButton />
      <h1 className='text-3xl my-4'>Delete Book</h1>
      {loading && <Spinner />}
      
      {ConfirmationDialogFactory.createDialog('delete', {
        onConfirm: handleDeleteBook,
        onCancel: handleCancel
      })}
    </div>
  );
};

export default DeleteBook;