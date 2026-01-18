// bookService.js
import { Book } from '../models/bookModel.js';
import ValidatorFactory from '../models/bookValidatorFactory.js';

class BookServiceFactory {
  static createService(type) {
    const services = {
      crud: () => new BookCRUDService(),
      query: () => new BookQueryService(),
      validation: () => new BookValidationService()
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown service type: ${type}`);
    }

    return service();
  }
}

class BookCRUDService {
  async create(data, user) {
    // Validate
    const validator = ValidatorFactory.createValidator('book');
    const validation = validator.validate({
      ...data,
      owner: user?._id || data.owner
    });

    if (!validation.isValid) {
      const error = new Error('Validation failed');
      error.status = 400;
      error.details = validation.errors;
      throw error;
    }

    // Check required fields
    if (!data.title || !data.author || !data.publishYear) {
      const error = new Error('Send all required fields: title, author, publishYear');
      error.status = 400;
      throw error;
    }

    // Create book
    const book = await Book.create({
      ...data,
      owner: user?._id || data.owner
    });

    return book;
  }

  async findById(id) {
    return await Book.findById(id).populate('owner', 'username email');
  }

  async findAll(query = {}) {
    const { author, minPrice, maxPrice, year, owner, limit = 50 } = query;
    
    let dbQuery = Book.find();

    // Apply filters
    if (author) {
      dbQuery = dbQuery.where('author').regex(new RegExp(author, 'i'));
    }

    if (minPrice || maxPrice) {
      const priceFilter = {};
      if (minPrice) priceFilter.$gte = parseFloat(minPrice);
      if (maxPrice) priceFilter.$lte = parseFloat(maxPrice);
      dbQuery = dbQuery.where('price').gte(priceFilter.$gte || 0).lte(priceFilter.$lte || Infinity);
    }

    if (year) {
      dbQuery = dbQuery.where('publishYear').equals(parseInt(year));
    }

    if (owner) {
      dbQuery = dbQuery.where('owner').equals(owner);
    }

    const books = await dbQuery
      .limit(parseInt(limit))
      .populate('owner', 'username email')
      .sort({ createdAt: -1 });

    return {
      count: books.length,
      data: books
    };
  }

  async update(id, data, user) {
    // Validate update data
    const validator = ValidatorFactory.createValidator('bookUpdate');
    const validation = validator.validate(data);

    if (!validation.isValid) {
      const error = new Error('Validation failed');
      error.status = 400;
      error.details = validation.errors;
      throw error;
    }

    // Find book
    const book = await Book.findById(id);
    
    if (!book) {
      return null;
    }

    // Check ownership if user is provided
    if (user && !book.isOwnedBy(user._id) && !user.isAdmin()) {
      const error = new Error('Not authorized to update this book');
      error.status = 403;
      throw error;
    }

    // Update
    Object.assign(book, data);
    await book.save();

    return book;
  }

  async delete(id, user) {
    const book = await Book.findById(id);
    
    if (!book) {
      return null;
    }

    // Check ownership if user is provided
    if (user && !book.isOwnedBy(user._id) && !user.isAdmin()) {
      const error = new Error('Not authorized to delete this book');
      error.status = 403;
      throw error;
    }

    await book.deleteOne();
    return book;
  }
}

class BookQueryService {
  async findByAuthor(author) {
    return await Book.findByAuthor(author);
  }

  async findByPriceRange(minPrice, maxPrice) {
    return await Book.findByPriceRange(minPrice, maxPrice);
  }

  async findByOwner(ownerId) {
    return await Book.findByOwner(ownerId);
  }

  async findRecent(limit = 10) {
    return await Book.findRecent(limit);
  }
}

class BookValidationService {
  validateCreate(data) {
    const validator = ValidatorFactory.createValidator('book');
    return validator.validate(data);
  }

  validateUpdate(data) {
    const validator = ValidatorFactory.createValidator('bookUpdate');
    return validator.validate(data);
  }
}

export { BookServiceFactory, BookCRUDService, BookQueryService, BookValidationService };