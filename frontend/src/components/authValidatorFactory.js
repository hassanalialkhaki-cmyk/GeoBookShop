class AuthValidatorFactory {
  static createValidator(type) {
    const validators = {
      signin: () => new SignInValidator(),
      signup: () => new SignUpValidator(),
      forgotPassword: () => new ForgotPasswordValidator()
    };

    const validator = validators[type];
    if (!validator) {
      throw new Error(`Unknown validator type: ${type}`);
    }

    return validator();
  }
}

class BaseAuthValidator {
  validateField(value, rules) {
    const errors = [];

    if (rules.required && (!value || value.toString().trim() === '')) {
      errors.push(`${rules.fieldName || 'This field'} is required`);
    }

    if (rules.minLength && value && value.length < rules.minLength) {
      errors.push(`${rules.fieldName} must be at least ${rules.minLength} characters`);
    }

    if (rules.maxLength && value && value.length > rules.maxLength) {
      errors.push(`${rules.fieldName} must be at most ${rules.maxLength} characters`);
    }

    if (rules.pattern && value && !rules.pattern.test(value)) {
      errors.push(rules.patternMessage || `${rules.fieldName} format is invalid`);
    }

    if (rules.custom) {
      const customError = rules.custom(value);
      if (customError) errors.push(customError);
    }

    return errors;
  }

  validate(data) {
    throw new Error('validate() must be implemented');
  }
}

class SignInValidator extends BaseAuthValidator {
  validate(data) {
    const errors = {};

    const emailErrors = this.validateField(data.email, {
      required: true,
      pattern: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      patternMessage: 'Please enter a valid email address',
      fieldName: 'Email'
    });
    if (emailErrors.length) errors.email = emailErrors;

    const passwordErrors = this.validateField(data.password, {
      required: true,
      minLength: 6,
      fieldName: 'Password'
    });
    if (passwordErrors.length) errors.password = passwordErrors;

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

class SignUpValidator extends BaseAuthValidator {
  validate(data) {
    const errors = {};

    const usernameErrors = this.validateField(data.username, {
      required: true,
      minLength: 3,
      maxLength: 50,
      pattern: /^[a-zA-Z0-9_]+$/,
      patternMessage: 'Username can only contain letters, numbers, and underscores',
      fieldName: 'Username'
    });
    if (usernameErrors.length) errors.username = usernameErrors;

    const emailErrors = this.validateField(data.email, {
      required: true,
      pattern: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      patternMessage: 'Please enter a valid email address',
      fieldName: 'Email'
    });
    if (emailErrors.length) errors.email = emailErrors;

    const passwordErrors = this.validateField(data.password, {
      required: true,
      minLength: 6,
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      patternMessage: 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      fieldName: 'Password'
    });
    if (passwordErrors.length) errors.password = passwordErrors;

    const confirmPasswordErrors = this.validateField(data.confirmPassword, {
      required: true,
      fieldName: 'Confirm Password',
      custom: (value) => {
        if (value !== data.password) {
          return 'Passwords do not match';
        }
        return null;
      }
    });
    if (confirmPasswordErrors.length) errors.confirmPassword = confirmPasswordErrors;

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

class ForgotPasswordValidator extends BaseAuthValidator {
  validate(data) {
    const errors = {};

    const emailErrors = this.validateField(data.email, {
      required: true,
      pattern: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      patternMessage: 'Please enter a valid email address',
      fieldName: 'Email'
    });
    if (emailErrors.length) errors.email = emailErrors;

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

export default AuthValidatorFactory;