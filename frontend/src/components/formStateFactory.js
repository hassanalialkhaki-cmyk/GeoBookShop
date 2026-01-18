import { useState } from 'react';

class FormStateFactory {
  static createFormState(initialState) {
    return new FormStateManager(initialState);
  }
}

class FormStateManager {
  constructor(initialState) {
    this.initialState = initialState;
  }

  useFormState() {
    const [formData, setFormData] = useState(this.initialState);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const updateField = (field, value) => {
      setFormData(prev => ({ ...prev, [field]: value }));
      // Clear error for this field when user starts typing
      if (errors[field]) {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        });
      }
    };

    const updateMultipleFields = (fields) => {
      setFormData(prev => ({ ...prev, ...fields }));
    };

    const reset = () => {
      setFormData(this.initialState);
      setErrors({});
      setLoading(false);
    };

    const setFieldError = (field, error) => {
      setErrors(prev => ({ ...prev, [field]: error }));
    };

    const setAllErrors = (errorObj) => {
      setErrors(errorObj);
    };

    return {
      formData,
      errors,
      loading,
      setLoading,
      updateField,
      updateMultipleFields,
      setFieldError,
      setAllErrors,
      reset
    };
  }
}

export default FormStateFactory;