import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import BackButton from '../components/BackButton';
import Spinner from '../components/Spinner';
import ApiServiceFactory from '../services/apiServiceFactory';
import FormValidatorFactory from '../components/formValidatorFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import FormStateFactory from '../components/formStateFactory';
import BookOperationFactory from '../components/bookOperationFactory';
import { BookFormFactory } from '../components/bookFormFactory';

const EditBook = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { enqueueSnackbar } = useSnackbar();

  // Create services using factories
  const apiService = ApiServiceFactory.createService('books');
  const validator = FormValidatorFactory.createValidator('book');
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);

  // Create edit operation
  const editOperation = BookOperationFactory.createOperation('edit', {
    apiService,
    notifier,
    navigate
  });

  // Create form state
  const formStateManager = FormStateFactory.createFormState({
    title: '',
    author: '',
    publishYear: '',
    price: '',
    description: ''
  });

  const {
    formData,
    errors,
    loading,
    setLoading,
    updateField,
    updateMultipleFields,
    setAllErrors
  } = formStateManager.useFormState();

  // Fetch book data on component mount
  useEffect(() => {
    const fetchBook = async () => {
      setLoading(true);
      const result = await editOperation.fetchBook(id);
      setLoading(false);

      if (result.success) {
        updateMultipleFields({
          title: result.data.title || '',
          author: result.data.author || '',
          publishYear: result.data.publishYear || '',
          price: result.data.price || '',
          description: result.data.description || ''
        });
      }
    };

    fetchBook();
  }, [id]);

  const handleEditBook = async () => {
    // Validate form
    const validation = validator.validate(formData);

    if (!validation.isValid) {
      setAllErrors(validation.errors);
      notifier.error('Please fix the form errors');
      return;
    }

    // Prepare data
    const bookData = {
      title: formData.title,
      author: formData.author,
      publishYear: parseInt(formData.publishYear),
      price: parseFloat(formData.price) || 0,
      description: formData.description || ''
    };

    setLoading(true);
    await editOperation.execute(id, bookData);
    setLoading(false);
  };

  return (
    <div className="p-4">
      <BackButton />
      <h1 className="text-3xl my-4">Edit Book</h1>
      {loading && <Spinner />}
      
      {BookFormFactory.createForm('edit', {
        formData,
        errors,
        updateField,
        onSubmit: handleEditBook,
        loading
      })}
    </div>
  );
};

export default EditBook;