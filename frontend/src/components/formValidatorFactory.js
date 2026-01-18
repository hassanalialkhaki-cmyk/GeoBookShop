class FormValidatorFactory {
  static createValidator(type) {
    const validators = {
      book: () => new BookFormValidator(),
      user: () => new UserFormValidator(),
      login: () => new LoginFormValidator()
    };

    const validator = validators[type];
    if (!validator) {
      throw new Error(`Unknown validator type: ${type}`);
    }

    return validator();
  }
}

class BaseFormValidator {
  validate(data) {
    throw new Error('validate() must be implemented');
  }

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

    if (rules.min && value && value < rules.min) {
      errors.push(`${rules.fieldName} must be at least ${rules.min}`);
    }

    if (rules.max && value && value > rules.max) {
      errors.push(`${rules.fieldName} must be at most ${rules.max}`);
    }

    if (rules.pattern && value && !rules.pattern.test(value)) {
      errors.push(rules.patternMessage || `${rules.fieldName} format is invalid`);
    }

    return errors;
  }
}

class BookFormValidator extends BaseFormValidator {
  validate(data) {
    const errors = {};

    const titleErrors = this.validateField(data.title, {
      required: true,
      minLength: 1,
      maxLength: 200,
      fieldName: 'Title'
    });
    if (titleErrors.length) errors.title = titleErrors;

    const authorErrors = this.validateField(data.author, {
      required: true,
      minLength: 1,
      maxLength: 100,
      fieldName: 'Author'
    });
    if (authorErrors.length) errors.author = authorErrors;

    const currentYear = new Date().getFullYear();
    const yearErrors = this.validateField(data.publishYear, {
      required: true,
      min: 1000,
      max: currentYear + 1,
      fieldName: 'Publish Year'
    });
    if (yearErrors.length) errors.publishYear = yearErrors;

    if (data.price !== undefined) {
      const priceErrors = this.validateField(data.price, {
        min: 0,
        fieldName: 'Price'
      });
      if (priceErrors.length) errors.price = priceErrors;
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

class UserFormValidator extends BaseFormValidator {
  validate(data) {
    const errors = {};

    const usernameErrors = this.validateField(data.username, {
      required: true,
      minLength: 3,
      maxLength: 50,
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
      fieldName: 'Password'
    });
    if (passwordErrors.length) errors.password = passwordErrors;

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

class LoginFormValidator extends BaseFormValidator {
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
      fieldName: 'Password'
    });
    if (passwordErrors.length) errors.password = passwordErrors;

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    };
  }
}

export default FormValidatorFactory;