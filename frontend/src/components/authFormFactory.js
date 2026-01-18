import React from 'react';

class AuthFormFactory {
  static createForm(type, props) {
    const forms = {
      signin: () => <SignInFormComponent {...props} />,
      signup: () => <SignUpFormComponent {...props} />,
      forgotPassword: () => <ForgotPasswordFormComponent {...props} />
    };

    const form = forms[type];
    if (!form) {
      throw new Error(`Unknown form type: ${type}`);
    }

    return form();
  }
}

// Base Form Field Component
const AuthFormField = ({ 
  label, 
  type, 
  name, 
  value, 
  onChange, 
  placeholder,
  errors,
  required = false 
}) => {
  return (
    <div className="form-field">
      {label && (
        <label htmlFor={name}>
          {label} {required && <span className="required">*</span>}
        </label>
      )}
      <input
        type={type}
        name={name}
        id={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={errors && errors.length > 0 ? 'error' : ''}
      />
      {errors && errors.length > 0 && (
        <div className="error-message">
          {errors.map((error, index) => (
            <span key={index}>{error}</span>
          ))}
        </div>
      )}
    </div>
  );
};

// Sign In Form Component
const SignInFormComponent = ({ 
  formData, 
  errors, 
  onChange, 
  onSubmit, 
  loading 
}) => {
  return (
    <div className="auth-form-container signin-container">
      <h2>Sign In</h2>
      <form onSubmit={onSubmit}>
        <AuthFormField
          label="Your Email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={onChange}
          errors={errors.email}
          required
        />
        
        <AuthFormField
          label="Your Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={onChange}
          errors={errors.password}
          required
        />

        <button 
          type="submit" 
          disabled={loading}
          className={loading ? 'loading' : ''}
        >
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
      
      <div className="form-footer">
        <p>
          Don't have an account? <a href="/signup">Sign Up</a>
        </p>
        <p>
          <a href="/forgot-password">Forgot Password?</a>
        </p>
      </div>
    </div>
  );
};

// Sign Up Form Component
const SignUpFormComponent = ({ 
  formData, 
  errors, 
  onChange, 
  onSubmit, 
  loading 
}) => {
  return (
    <div className="auth-form-container signup-container">
      <h2>Create an Account</h2>
      <form onSubmit={onSubmit}>
        <AuthFormField
          label="Your Username"
          type="text"
          name="username"
          placeholder="Choose a username"
          value={formData.username}
          onChange={onChange}
          errors={errors.username}
          required
        />

        <AuthFormField
          label="Your Email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={onChange}
          errors={errors.email}
          required
        />
        
        <AuthFormField
          label="Your Password"
          type="password"
          name="password"
          placeholder="Create a password"
          value={formData.password}
          onChange={onChange}
          errors={errors.password}
          required
        />
        
        <AuthFormField
          label="Confirm Password"
          type="password"
          name="confirmPassword"
          placeholder="Type your password again"
          value={formData.confirmPassword}
          onChange={onChange}
          errors={errors.confirmPassword}
          required
        />

        <button 
          type="submit" 
          disabled={loading}
          className={loading ? 'loading' : ''}
        >
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>
      
      <div className="form-footer">
        <p>
          Already have an account? <a href="/signin">Sign In</a>
        </p>
      </div>
    </div>
  );
};

// Forgot Password Form Component
const ForgotPasswordFormComponent = ({ 
  formData, 
  errors, 
  onChange, 
  onSubmit, 
  loading 
}) => {
  return (
    <div className="auth-form-container forgot-password-container">
      <h2>Reset Password</h2>
      <p className="form-description">
        Enter your email address and we'll send you a link to reset your password.
      </p>
      <form onSubmit={onSubmit}>
        <AuthFormField
          label="Your Email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={onChange}
          errors={errors.email}
          required
        />

        <button 
          type="submit" 
          disabled={loading}
          className={loading ? 'loading' : ''}
        >
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>
      
      <div className="form-footer">
        <p>
          Remember your password? <a href="/signin">Sign In</a>
        </p>
      </div>
    </div>
  );
};

export { AuthFormFactory, AuthFormField };