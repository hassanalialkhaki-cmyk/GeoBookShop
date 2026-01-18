class AuthServiceFactory {
  static createService(type, apiService, notifier, navigate) {
    const services = {
      signin: () => new SignInService(apiService, notifier, navigate),
      signup: () => new SignUpService(apiService, notifier, navigate),
      logout: () => new LogoutService(apiService, notifier, navigate)
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown auth service: ${type}`);
    }

    return service();
  }
}

class BaseAuthService {
  constructor(apiService, notifier, navigate) {
    this.apiService = apiService;
    this.notifier = notifier;
    this.navigate = navigate;
  }

  async execute(data) {
    throw new Error('execute() must be implemented');
  }

  storeToken(token) {
    localStorage.setItem('token', token);
  }

  storeUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
}

class SignInService extends BaseAuthService {
  async execute(credentials) {
    const result = await this.apiService.login(credentials);

    if (result.success) {
      this.storeToken(result.data.token);
      this.storeUser(result.data);
      this.notifier.success('Signed in successfully!');
      this.navigate('/');
      return { success: true };
    } else {
      this.notifier.error(result.error || 'Invalid email or password');
      return { success: false, error: result.error };
    }
  }
}

class SignUpService extends BaseAuthService {
  async execute(userData) {
    const result = await this.apiService.register(userData);

    if (result.success) {
      this.storeToken(result.data.token);
      this.storeUser(result.data);
      this.notifier.success('Account created successfully!');
      this.navigate('/');
      return { success: true };
    } else {
      this.notifier.error(result.error || 'Registration failed');
      return { success: false, error: result.error };
    }
  }
}

class LogoutService extends BaseAuthService {
  async execute() {
    await this.apiService.logout();
    this.clearAuth();
    this.notifier.info('Logged out successfully');
    this.navigate('/signin');
    return { success: true };
  }
}

export { AuthServiceFactory, BaseAuthService };