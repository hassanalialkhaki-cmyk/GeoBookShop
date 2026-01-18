// bookModel.js
import mongoose from "mongoose";

// Schema Field Factory
class SchemaFieldFactory {
  static createField(type, fieldConfig) {
    const fields = {
      string: (config) => ({
        type: String,
        required: config.required || false,
        default: config.default || undefined,
        trim: true,
        maxlength: config.maxlength,
        index: config.index || false
      }),
      number: (config) => ({
        type: Number,
        required: config.required || false,
        default: config.default !== undefined ? config.default : undefined,
        min: config.min,
        max: config.max,
        index: config.index || false
      }),
      reference: (config) => ({
        type: mongoose.Schema.Types.ObjectId,
        ref: config.ref,
        required: config.required || false,
        index: config.index || false
      })
    };

    const fieldBuilder = fields[type];
    if (!fieldBuilder) {
      throw new Error(`Unknown field type: ${type}`);
    }

    const field = fieldBuilder(fieldConfig);
    
    // Remove undefined values
    return Object.fromEntries(
      Object.entries(field).filter(([_, v]) => v !== undefined)
    );
  }
}

// Book Schema Builder
class BookSchemaBuilder {
  constructor() {
    this.fields = {};
    this.buildSchema();
  }

  buildSchema() {
    this.fields = {
      title: SchemaFieldFactory.createField('string', {
        required: true,
        index: true
      }),
      author: SchemaFieldFactory.createField('string', {
        required: true,
        index: true
      }),
      publishYear: SchemaFieldFactory.createField('number', {
        required: true,
        min: 1000,
        max: new Date().getFullYear() + 1
      }),
      price: SchemaFieldFactory.createField('number', {
        required: true,
        default: 0,
        min: 0
      }),
      description: SchemaFieldFactory.createField('string', {
        default: '',
        maxlength: 2000
      }),
      owner: SchemaFieldFactory.createField('reference', {
        ref: 'User',
        required: true,
        index: true
      })
    };

    return this;
  }

  getSchema() {
    return new mongoose.Schema(this.fields, {
      timestamps: true,
      toJSON: { virtuals: true },
      toObject: { virtuals: true }
    });
  }
}

// Schema Enhancer Factory
class SchemaEnhancerFactory {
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
    schema.methods.getFormattedPrice = function() {
      return `$${this.price.toFixed(2)}`;
    };

    schema.methods.isOwnedBy = function(userId) {
      return this.owner.toString() === userId.toString();
    };

    schema.methods.getAge = function() {
      return new Date().getFullYear() - this.publishYear;
    };

    schema.methods.getSummary = function() {
      return {
        id: this._id,
        title: this.title,
        author: this.author,
        year: this.publishYear,
        price: this.getFormattedPrice()
      };
    };
  }

  static addStatics(schema) {
    schema.statics.findByAuthor = function(author) {
      return this.find({ author: new RegExp(author, 'i') });
    };

    schema.statics.findByPriceRange = function(minPrice, maxPrice) {
      return this.find({
        price: { $gte: minPrice, $lte: maxPrice }
      });
    };

    schema.statics.findByOwner = function(ownerId) {
      return this.find({ owner: ownerId }).populate('owner', 'username email');
    };

    schema.statics.findRecent = function(limit = 10) {
      return this.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('owner', 'username email');
    };

    schema.statics.findByYear = function(year) {
      return this.find({ publishYear: year });
    };

    schema.statics.findByYearRange = function(startYear, endYear) {
      return this.find({
        publishYear: { $gte: startYear, $lte: endYear }
      });
    };
  }

  static addVirtuals(schema) {
    schema.virtual('ageInYears').get(function() {
      return new Date().getFullYear() - this.publishYear;
    });

    schema.virtual('shortDescription').get(function() {
      return this.description.length > 100 
        ? this.description.substring(0, 100) + '...'
        : this.description;
    });

    schema.virtual('isNew').get(function() {
      const currentYear = new Date().getFullYear();
      return this.publishYear >= currentYear - 1;
    });
  }

  static addMiddleware(schema) {
    // Pre-save middleware
    schema.pre('save', function(next) {
      if (this.title) this.title = this.title.trim();
      if (this.author) this.author = this.author.trim();
      if (this.description) this.description = this.description.trim();
      next();
    });

    // Post-save middleware
    schema.post('save', function(doc) {
      console.log(`Book "${doc.title}" by ${doc.author} has been saved`);
    });  t

    // Pre-remove middleware
    schema.pre('remove', function(next) {
      console.log(`Removing book: ${this.title}`);
      next();
    });
  }
}

// Book Model Factory
class BookModelFactory {
  static createModel() {
    // Build schema
    const schemaBuilder = new BookSchemaBuilder();
    const schema = schemaBuilder.getSchema();

    // Enhance schema
    SchemaEnhancerFactory.enhance(schema, 'methods');
    SchemaEnhancerFactory.enhance(schema, 'statics');
    SchemaEnhancerFactory.enhance(schema, 'virtuals');
    SchemaEnhancerFactory.enhance(schema, 'middleware');

    // Create and return model
    return mongoose.model('Book', schema);
  }
}

// Export the Book model
export const Book = BookModelFactory.createModel();

// Export factories for testing or extending
export { 
  SchemaFieldFactory, 
  BookSchemaBuilder, 
  SchemaEnhancerFactory, 
  BookModelFactory 
};