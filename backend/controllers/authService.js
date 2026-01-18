// authService.js
import User from '../models/User.js';
import TokenFactory from './tokenFactory.js';

class AuthService {
  static createService(type) {
    const services = {
      register: () => new RegisterService(),
      login: () => new LoginService(),
      logout: () => new LogoutService(),
      refresh: () => new RefreshTokenService()
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown service type: ${type}`);
    }

    return service();
  }
}

class BaseAuthService {
  async execute(data) {
    throw new Error('execute() must be implemented');
  }
}

class RegisterService extends BaseAuthService {
  async execute({ username, email, password }) {
    const userExists = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (userExists) {
      throw new Error('User already exists');
    }

    const user = await User.create({ username, email, password });

    if (!user) {
      throw new Error('Invalid user data');
    }

    const token = TokenFactory.createToken('access', user._id);
    const refreshToken = TokenFactory.createToken('refresh', user._id);

    return { user, token, refreshToken, status: 201 };
  }
}

class LoginService extends BaseAuthService {
  async execute({ email, password }) {
    const user = await User.findOne({ email });

    if (!user || !(await user.comparePassword(password))) {
      const error = new Error('Invalid email or password');
      error.status = 401;
      throw error;
    }

    const token = TokenFactory.createToken('access', user._id);
    const refreshToken = TokenFactory.createToken('refresh', user._id);

    return { user, token, refreshToken };
  }
}

class LogoutService extends BaseAuthService {
  async execute() {
    return { message: 'Logged out successfully' };
  }
}

class RefreshTokenService extends BaseAuthService {
  async execute({ refreshToken }) {
    if (!refreshToken) {
      const error = new Error('Refresh token not found');
      error.status = 401;
      throw error;
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      const error = new Error('User not found');
      error.status = 401;
      throw error;
    }

    const token = TokenFactory.createToken('access', user._id);
    return { token };
  }
}

export default AuthService;