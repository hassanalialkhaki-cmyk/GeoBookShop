import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { AuthFormFactory } from '../components/authFormFactory';
import ApiServiceFactory from '../components/apiServiceFactory';
import AuthValidatorFactory from '../components/authValidatorFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import FormStateFactory from '../components/formStateFactory';
import { AuthServiceFactory } from '../components/authServiceFactory';
import '../assets/signin.css';

const SignInForm = () => {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  // Create services
  const apiService = ApiServiceFactory.createService('auth');
  const validator = AuthValidatorFactory.createValidator('signin');
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);
  const authService = AuthServiceFactory.createService('signin', apiService, notifier, navigate);

  // Form state
  const formStateManager = FormStateFactory.createFormState({
    email: '',
    password: ''
  });

  const {
    formData,
    errors,
    loading,
    setLoading,
    updateField,
    setAllErrors
  } = formStateManager.useFormState();

  const handleChange = (e) => {
    const { name, value } = e.target;
    updateField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    const validation = validator.validate(formData);
    if (!validation.isValid) {
      setAllErrors(validation.errors);
      notifier.error('Please fix the form errors');
      return;
    }

    // Sign in
    setLoading(true);
    await authService.execute(formData);
    setLoading(false);
  };

  return AuthFormFactory.createForm('signin', {
    formData,
    errors,
    onChange: handleChange,
    onSubmit: handleSubmit,
    loading
  });
};

export default SignInForm;