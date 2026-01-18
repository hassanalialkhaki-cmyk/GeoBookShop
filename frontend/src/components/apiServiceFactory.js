import axios from 'axios';

class ApiServiceFactory {
  static createService(type, baseURL = 'http://localhost:3000') {
    const services = {
      books: () => new BooksApiService(baseURL),
      auth: () => new AuthApiService(baseURL),
      users: () => new UsersApiService(baseURL)
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown service type: ${type}`);
    }

    return service();
  }
}

class BaseApiService {
  constructor(baseURL) {
    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Add token interceptor
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );
  }

  async handleRequest(request) {
    try {
      const response = await request();
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.message || error.message
      };
    }
  }
}

class BooksApiService extends BaseApiService {
  async create(bookData) {
    return this.handleRequest(() => 
      this.client.post('/books', bookData)
    );
  }

  async getAll(filters = {}) {
    return this.handleRequest(() => 
      this.client.get('/books', { params: filters })
    );
  }

  async getById(id) {
    return this.handleRequest(() => 
      this.client.get(`/books/${id}`)
    );
  }

  async update(id, bookData) {
    return this.handleRequest(() => 
      this.client.put(`/books/${id}`, bookData)
    );
  }

  async delete(id) {
    return this.handleRequest(() => 
      this.client.delete(`/books/${id}`)
    );
  }

  async getByAuthor(author) {
    return this.handleRequest(() => 
      this.client.get(`/books/author/${author}`)
    );
  }

  async getMyBooks() {
    return this.handleRequest(() => 
      this.client.get('/books/my-books')
    );
  }
}

class AuthApiService extends BaseApiService {
  async register(userData) {
    return this.handleRequest(() => 
      this.client.post('/auth/register', userData)
    );
  }

  async login(credentials) {
    return this.handleRequest(() => 
      this.client.post('/auth/login', credentials)
    );
  }

  async logout() {
    return this.handleRequest(() => 
      this.client.post('/auth/logout')
    );
  }
}

class UsersApiService extends BaseApiService {
  async getProfile() {
    return this.handleRequest(() => 
      this.client.get('/auth/profile')
    );
  }

  async updateProfile(data) {
    return this.handleRequest(() => 
      this.client.put('/auth/profile', data)
    );
  }
}

export default ApiServiceFactory;