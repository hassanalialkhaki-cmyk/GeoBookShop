import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import BackButton from '../components/BackButton';
import Spinner from '../components/Spinner';
import ApiServiceFactory from '../components/apiServiceFactory';
import FormValidatorFactory from '../components/formValidatorFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import FormStateFactory from '../components/formStateFactory';

const CreateBooks = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  // Create services using factories
  const apiService = ApiServiceFactory.createService('books');
  const validator = FormValidatorFactory.createValidator('book');
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);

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
    setAllErrors
  } = formStateManager.useFormState();

  const handleSaveBook = async () => {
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

    // Call API
    const result = await apiService.create(bookData);

    setLoading(false);

    if (result.success) {
      notifier.success('Book created successfully');
      navigate('/');
    } else {
      notifier.error(result.error || 'Failed to create book');
    }
  };

  const renderFieldError = (fieldName) => {
    if (errors[fieldName] && errors[fieldName].length > 0) {
      return (
        <div className="text-red-500 text-sm mt-1">
          {errors[fieldName].map((error, index) => (
            <div key={index}>{error}</div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className='p-4'>
      <BackButton />
      <h1 className='text-3xl my-4'>Create Book</h1>
      {loading ? <Spinner /> : ''}
      <div className='flex flex-col border-2 border-sky-400 rounded-xl w-[600px] p-4 mx-auto'>
        
        {/* Title Field */}
        <div className='my-4'>
          <label className='text-xl mr-4 text-gray-500'>Title *</label>
          <input 
            type='text'
            value={formData.title}
            onChange={(e) => updateField('title', e.target.value)}
            className={`border-2 px-4 py-2 w-full ${
              errors.title ? 'border-red-500' : 'border-gray-500'
            }`}
            placeholder='Enter book title'
          />
          {renderFieldError('title')}
        </div>

        {/* Author Field */}
        <div className='my-4'>
          <label className='text-xl mr-4 text-gray-500'>Author *</label>
          <input 
            type='text'
            value={formData.author}
            onChange={(e) => updateField('author', e.target.value)}
            className={`border-2 px-4 py-2 w-full ${
              errors.author ? 'border-red-500' : 'border-gray-500'
            }`}
            placeholder='Enter author name'
          />
          {renderFieldError('author')}
        </div>

        {/* Publish Year Field */}
        <div className='my-4'>
          <label className='text-xl mr-4 text-gray-500'>Publish Year *</label>
          <input 
            type='number'
            value={formData.publishYear}
            onChange={(e) => updateField('publishYear', e.target.value)}
            className={`border-2 px-4 py-2 w-full ${
              errors.publishYear ? 'border-red-500' : 'border-gray-500'
            }`}
            placeholder='Enter publish year (e.g., 2024)'
            min='1000'
            max={new Date().getFullYear() + 1}
          />
          {renderFieldError('publishYear')}
        </div>

        {/* Price Field */}
        <div className='my-4'>
          <label className='text-xl mr-4 text-gray-500'>Price</label>
          <input 
            type='number'
            value={formData.price}
            onChange={(e) => updateField('price', e.target.value)}
            className={`border-2 px-4 py-2 w-full ${
              errors.price ? 'border-red-500' : 'border-gray-500'
            }`}
            placeholder='Enter price (optional)'
            min='0'
            step='0.01'
          />
          {renderFieldError('price')}
        </div>

        {/* Description Field */}
        <div className='my-4'>
          <label className='text-xl mr-4 text-gray-500'>Description</label>
          <textarea 
            value={formData.description}
            onChange={(e) => updateField('description', e.target.value)}
            className='border-2 border-gray-500 px-4 py-2 w-full'
            placeholder='Enter book description (optional)'
            rows='4'
          />
        </div>

        {/* Submit Button */}
        <button 
          type="submit" 
          className='p-2 bg-sky-300 m-8 hover:bg-sky-400 transition-colors rounded disabled:bg-gray-300 disabled:cursor-not-allowed'
          onClick={handleSaveBook}
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  );
};

export default CreateBooks;