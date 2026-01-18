// tokenFactory.js
import jwt from 'jsonwebtoken';

class TokenFactory {
  static createToken(type, userId) {
    const factories = {
      access: () => new AccessTokenGenerator(userId),
      refresh: () => new RefreshTokenGenerator(userId)
    };

    const factory = factories[type];
    if (!factory) {
      throw new Error(`Unknown token type: ${type}`);
    }

    return factory().generate();
  }
}

class TokenGenerator {
  constructor(userId) {
    this.userId = userId;
  }

  generate() {
    throw new Error('generate() must be implemented');
  }
}

class AccessTokenGenerator extends TokenGenerator {
  generate() {
    return jwt.sign(
      { id: this.userId }, 
      process.env.JWT_SECRET, 
      { expiresIn: '30d' }
    );
  }
}

class RefreshTokenGenerator extends TokenGenerator {
  generate() {
    return jwt.sign(
      { id: this.userId }, 
      process.env.JWT_REFRESH_SECRET, 
      { expiresIn: '7d' }
    );
  }
}

export default TokenFactory;