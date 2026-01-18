import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Book } from './models/bookModel.js';
import User from './models/User.js';
import DatabaseConnectionFactory from './config/database.js';

dotenv.config();

const seedData = async () => {
  try {
    const dbConnection = DatabaseConnectionFactory.createConnection('mongodb');
    await dbConnection.connect();

    // Clear existing data
    await User.deleteMany({});
    await Book.deleteMany({});

    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@bookstore.com',
      password: 'admin123',
      role: 'admin'
    });

    // Create regular user
    const regularUser = await User.create({
      username: 'john_doe',
      email: 'john@example.com',
      password: 'password123',
      role: 'user'
    });

    // Create sample books
    const books = [
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        publishYear: 1925,
        price: 12.99,
        description: 'A classic American novel',
        owner: adminUser._id
      },
      {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        publishYear: 1960,
        price: 14.99,
        description: 'A gripping tale of racial injustice',
        owner: adminUser._id
      },
      {
        title: '1984',
        author: 'George Orwell',
        publishYear: 1949,
        price: 13.99,
        description: 'A dystopian social science fiction',
        owner: regularUser._id
      },
      {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        publishYear: 1813,
        price: 11.99,
        description: 'A romantic novel of manners',
        owner: regularUser._id
      },
      {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        publishYear: 1951,
        price: 13.49,
        description: 'A story about teenage rebellion',
        owner: adminUser._id
      }
    ];

    await Book.insertMany(books);

    console.log('✅ Sample data seeded successfully!');
    console.log(`👤 Admin: admin@bookstore.com / admin123`);
    console.log(`👤 User: john@example.com / password123`);
    console.log(`📚 ${books.length} books created`);

    await dbConnection.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedData();