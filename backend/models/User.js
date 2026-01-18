// User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// User Field Factory
class UserFieldFactory {
  static createField(type, config) {
    const fieldBuilders = {
      username: () => ({
        type: String,
        required: true,
        unique: true,
        trim: true,
        minlength: config.minlength || 3,
        maxlength: config.maxlength || 50,
        index: true
      }),
      email: () => ({
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [
          /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
          'Please enter a valid email'
        ],
        index: true
      }),
      password: () => ({
        type: String,
        required: true,
        minlength: config.minlength || 6,
        select: false // Don't include in queries by default
      }),
      role: () => ({
        type: String,
        enum: config.roles || ['user', 'admin', 'seller'],
        default: config.default || 'user',
        index: true
      }),
      profile: () => ({
        firstName: { type: String, trim: true },
        lastName: { type: String, trim: true },
        phone: { type: String, trim: true },
        address: {
          street: String,
          city: String,
          state: String,
          zipCode: String,
          country: String
        },
        avatar: { type: String, default: '' }
      }),
      status: () => ({
        type: String,
        enum: ['active', 'inactive', 'suspended'],
        default: 'active',
        index: true
      })
    };

    const builder = fieldBuilders[type];
    if (!builder) {
      throw new Error(`Unknown field type: ${type}`);
    }

    return builder();
  }
}

// User Schema Builder
class UserSchemaBuilder {
  constructor(config = {}) {
    this.config = config;
    this.fields = {};
    this.buildSchema();
  }

  buildSchema() {
    this.fields = {
      username: UserFieldFactory.createField('username', {
        minlength: this.config.usernameMinLength || 3,
        maxlength: this.config.usernameMaxLength || 50
      }),
      email: UserFieldFactory.createField('email', {}),
      password: UserFieldFactory.createField('password', {
        minlength: this.config.passwordMinLength || 6
      }),
      role: UserFieldFactory.createField('role', {
        roles: this.config.roles || ['user', 'admin', 'seller'],
        default: this.config.defaultRole || 'user'
      })
    };

    // Optionally add profile fields
    if (this.config.includeProfile) {
      this.fields.profile = UserFieldFactory.createField('profile', {});
    }

    // Optionally add status field
    if (this.config.includeStatus) {
      this.fields.status = UserFieldFactory.createField('status', {});
    }

    return this;
  }

  getSchema() {
    return new mongoose.Schema(this.fields, {
      timestamps: true,
      toJSON: { 
        virtuals: true,
        transform: function(doc, ret) {
          delete ret.password;
          return ret;
        }
      },
      toObject: { 
        virtuals: true,
        transform: function(doc, ret) {
          delete ret.password;
          return ret;
        }
      }
    });
  }
}

// Password Service Factory
class PasswordServiceFactory {
  static createService(type) {
    const services = {
      hasher: () => new PasswordHasher(),
      validator: () => new PasswordValidator(),
      comparer: () => new PasswordComparer()
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown password service: ${type}`);
    }

    return service();
  }
}

class PasswordHasher {
  async hash(password, saltRounds = 10) {
    return await bcrypt.hash(password, saltRounds);
  }
}

class PasswordComparer {
  async compare(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
}

class PasswordValidator {
  validate(password) {
    const errors = [];

    if (!password || password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

// User Schema Enhancer Factory
class UserSchemaEnhancerFactory {
  static enhance(schema, type) {
    const enhancers = {
      methods: () => this.addMethods(schema),
      statics: () => this.addStatics(schema),
      virtuals: () => this.addVirtuals(schema),
      middleware: () => this.addMiddleware(schema)
    };

    const enhancer = enhancers[type];
    if (enhancer) {
      enhancer();
    }

    return schema;
  }

  static addMethods(schema) {
    // Password comparison
    schema.methods.comparePassword = async function(password) {
      const comparer = PasswordServiceFactory.createService('comparer');
      return await comparer.compare(password, this.password);
    };

    // Check if user has role
    schema.methods.hasRole = function(role) {
      return this.role === role;
    };

    // Check if user is admin
    schema.methods.isAdmin = function() {
      return this.role === 'admin';
    };

    // Check if user is seller
    schema.methods.isSeller = function() {
      return this.role === 'seller' || this.role === 'admin';
    };

    // Get full name
    schema.methods.getFullName = function() {
      if (this.profile?.firstName && this.profile?.lastName) {
        return `${this.profile.firstName} ${this.profile.lastName}`;
      }
      return this.username;
    };

    // Get public profile
    schema.methods.getPublicProfile = function() {
      return {
        id: this._id,
        username: this.username,
        email: this.email,
        role: this.role,
        createdAt: this.createdAt
      };
    };

    // Update last login
    schema.methods.updateLastLogin = async function() {
      this.lastLogin = new Date();
      return await this.save();
    };
  }

  static addStatics(schema) {
    // Find by email
    schema.statics.findByEmail = function(email) {
      return this.findOne({ email: email.toLowerCase() });
    };

    // Find by username
    schema.statics.findByUsername = function(username) {
      return this.findOne({ username: new RegExp(`^${username}$`, 'i') });
    };

    // Find by role
    schema.statics.findByRole = function(role) {
      return this.find({ role });
    };

    // Find admins
    schema.statics.findAdmins = function() {
      return this.find({ role: 'admin' });
    };

    // Find sellers
    schema.statics.findSellers = function() {
      return this.find({ role: { $in: ['seller', 'admin'] } });
    };

    // Check if email exists
    schema.statics.emailExists = async function(email) {
      const user = await this.findOne({ email: email.toLowerCase() });
      return !!user;
    };

    // Check if username exists
    schema.statics.usernameExists = async function(username) {
      const user = await this.findOne({ username: new RegExp(`^${username}$`, 'i') });
      return !!user;
    };

    // Get user statistics
    schema.statics.getStatistics = async function() {
      const total = await this.countDocuments();
      const admins = await this.countDocuments({ role: 'admin' });
      const sellers = await this.countDocuments({ role: 'seller' });
      const users = await this.countDocuments({ role: 'user' });

      return { total, admins, sellers, users };
    };
  }

  static addVirtuals(schema) {
    // Full name virtual
    schema.virtual('fullName').get(function() {
      if (this.profile?.firstName && this.profile?.lastName) {
        return `${this.profile.firstName} ${this.profile.lastName}`;
      }
      return this.username;
    });

    // Account age virtual
    schema.virtual('accountAge').get(function() {
      if (!this.createdAt) return 0;
      const now = new Date();
      const created = new Date(this.createdAt);
      const diffTime = Math.abs(now - created);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    });

    // Is new user (registered within 30 days)
    schema.virtual('isNewUser').get(function() {
      return this.accountAge <= 30;
    });
  }

  static addMiddleware(schema) {
    // Pre-save: Hash password
    schema.pre('save', async function(next) {
      if (!this.isModified('password')) {
        return next();
      }

      try {
        const hasher = PasswordServiceFactory.createService('hasher');
        this.password = await hasher.hash(this.password);
        next();
      } catch (error) {
        next(error);
      }
    });

    // Pre-save: Lowercase email
    schema.pre('save', function(next) {
      if (this.email) {
        this.email = this.email.toLowerCase().trim();
      }
      if (this.username) {
        this.username = this.username.trim();
      }
      next();
    });

    // Post-save: Log user creation
    schema.post('save', function(doc, next) {
      if (doc.isNew) {
        console.log(`New user registered: ${doc.username} (${doc.email})`);
      }
      next();
    });

    // Pre-remove: Log user deletion
    schema.pre('remove', function(next) {
      console.log(`Removing user: ${this.username}`);
      next();
    });

    // Pre-update: Prevent password update without hashing
    schema.pre('findOneAndUpdate', async function(next) {
      const update = this.getUpdate();
      if (update.password) {
        const hasher = PasswordServiceFactory.createService('hasher');
        update.password = await hasher.hash(update.password);
      }
      next();
    });
  }
}

// User Model Factory
class UserModelFactory {
  static createModel(config = {}) {
    // Build schema
    const schemaBuilder = new UserSchemaBuilder(config);
    const schema = schemaBuilder.getSchema();

    // Enhance schema
    UserSchemaEnhancerFactory.enhance(schema, 'methods');
    UserSchemaEnhancerFactory.enhance(schema, 'statics');
    UserSchemaEnhancerFactory.enhance(schema, 'virtuals');
    UserSchemaEnhancerFactory.enhance(schema, 'middleware');

    // Create and return model
    return mongoose.model('User', schema);
  }
}

// Export the User model with default configuration
export default UserModelFactory.createModel({
  usernameMinLength: 3,
  usernameMaxLength: 50,
  passwordMinLength: 6,
  roles: ['user', 'admin', 'seller'],
  defaultRole: 'user',
  includeProfile: false,
  includeStatus: false
});

// Export factories for testing or extending
export { 
  UserFieldFactory,
  UserSchemaBuilder,
  PasswordServiceFactory,
  UserSchemaEnhancerFactory,
  UserModelFactory
};