class BookDataService {
  constructor(apiService, notifier) {
    this.apiService = apiService;
    this.notifier = notifier;
  }

  async fetchBook(id) {
    const result = await this.apiService.getById(id);

    if (result.success) {
      return { success: true, data: result.data.data };
    } else {
      this.notifier.error(result.error || 'Failed to fetch book');
      return { success: false, error: result.error };
    }
  }

  async fetchBooks(filters = {}) {
    const result = await this.apiService.getAll(filters);

    if (result.success) {
      return { success: true, data: result.data.data };
    } else {
      this.notifier.error(result.error || 'Failed to fetch books');
      return { success: false, error: result.error };
    }
  }

  async searchBooks(query) {
    const result = await this.apiService.getAll({ search: query });

    if (result.success) {
      return { success: true, data: result.data.data };
    } else {
      this.notifier.error(result.error || 'Search failed');
      return { success: false, error: result.error };
    }
  }
}

export default BookDataService;