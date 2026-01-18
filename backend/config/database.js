import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

class DatabaseConnectionFactory {
  static createConnection(type) {
    const connections = {
      mongodb: () => new MongoDBConnection(),
      test: () => new TestDatabaseConnection()
    };

    const connection = connections[type];
    if (!connection) {
      throw new Error(`Unknown database type: ${type}`);
    }

    return connection();
  }
}

class BaseDatabaseConnection {
  async connect() {
    throw new Error('connect() must be implemented');
  }

  async disconnect() {
    throw new Error('disconnect() must be implemented');
  }
}

class MongoDBConnection extends BaseDatabaseConnection {
  constructor() {
    super();
    this.uri = process.env.MONGODB_URI;
    this.options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    };
  }

  async connect() {
    try {
      await mongoose.connect(this.uri, this.options);
      console.log('✅ MongoDB Connected Successfully');
      
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.log('⚠️ MongoDB disconnected');
      });

    } catch (error) {
      console.error('❌ MongoDB connection failed:', error.message);
      process.exit(1);
    }
  }

  async disconnect() {
    try {
      await mongoose.disconnect();
      console.log('MongoDB disconnected');
    } catch (error) {
      console.error('Error disconnecting MongoDB:', error);
    }
  }
}

class TestDatabaseConnection extends BaseDatabaseConnection {
  async connect() {
    console.log('Test database connected');
  }

  async disconnect() {
    console.log('Test database disconnected');
  }
}

export default DatabaseConnectionFactory;