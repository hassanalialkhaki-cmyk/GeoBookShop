// responseFactory.js
class ResponseFactory {
  static createResponse(type, data) {
    const factories = {
      success: () => new SuccessResponse(data),
      error: () => new ErrorResponse(data),
      auth: () => new AuthResponse(data)
    };

    const factory = factories[type];
    if (!factory) {
      throw new Error(`Unknown response type: ${type}`);
    }

    return factory();
  }
}

class ResponseBuilder {
  constructor(data) {
    this.data = data;
  }

  send(res) {
    throw new Error('send() must be implemented');
  }
}

class SuccessResponse extends ResponseBuilder {
  send(res) {
    return res.status(this.data.status || 200).json({
      message: this.data.message,
      ...this.data.payload
    });
  }
}

class ErrorResponse extends ResponseBuilder {
  send(res) {
    return res.status(this.data.status || 500).json({
      message: this.data.message
    });
  }
}

class AuthResponse extends ResponseBuilder {
  send(res) {
    const { user, token, refreshToken } = this.data;

    if (refreshToken) {
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000
      });
    }

    return res.status(this.data.status || 200).json({
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      token
    });
  }
}

export default ResponseFactory;