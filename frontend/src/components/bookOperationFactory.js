import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

class BookOperationFactory {
  static createOperation(type, dependencies) {
    const operations = {
      delete: () => new DeleteBookOperation(dependencies),
      edit: () => new EditBookOperation(dependencies),
      view: () => new ViewBookOperation(dependencies)
    };

    const operation = operations[type];
    if (!operation) {
      throw new Error(`Unknown operation type: ${type}`);
    }

    return operation();
  }
}

class BaseBookOperation {
  constructor({ apiService, notifier, navigate }) {
    this.apiService = apiService;
    this.notifier = notifier;
    this.navigate = navigate;
  }

  async execute() {
    throw new Error('execute() must be implemented');
  }
}

class DeleteBookOperation extends BaseBookOperation {
  async execute(bookId) {
    const result = await this.apiService.delete(bookId);

    if (result.success) {
      this.notifier.success('Book deleted successfully');
      this.navigate('/');
      return { success: true };
    } else {
      this.notifier.error(result.error || 'Failed to delete book');
      return { success: false, error: result.error };
    }
  }
}

class EditBookOperation extends BaseBookOperation {
  async execute(bookId, bookData) {
    const result = await this.apiService.update(bookId, bookData);

    if (result.success) {
      this.notifier.success('Book updated successfully');
      this.navigate('/');
      return { success: true, data: result.data };
    } else {
      this.notifier.error(result.error || 'Failed to update book');
      return { success: false, error: result.error };
    }
  }

  async fetchBook(bookId) {
    const result = await this.apiService.getById(bookId);

    if (result.success) {
      return { success: true, data: result.data.data };
    } else {
      this.notifier.error(result.error || 'Failed to fetch book');
      return { success: false, error: result.error };
    }
  }
}

class ViewBookOperation extends BaseBookOperation {
  async execute(bookId) {
    const result = await this.apiService.getById(bookId);

    if (result.success) {
      return { success: true, data: result.data.data };
    } else {
      this.notifier.error(result.error || 'Failed to fetch book');
      return { success: false, error: result.error };
    }
  }
}

export default BookOperationFactory;