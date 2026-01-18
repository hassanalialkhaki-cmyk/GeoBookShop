import express from 'express';
import RouteHandlerFactory from './routeHandlerFactory.js';
import { BookServiceFactory } from '../services/bookService.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Create service instance
const bookService = BookServiceFactory.createService('crud');
const queryService = BookServiceFactory.createService('query');

// Create route handlers
const createHandler = RouteHandlerFactory.createHandler('create', bookService);
const listHandler = RouteHandlerFactory.createHandler('list', bookService);
const readHandler = RouteHandlerFactory.createHandler('read', bookService);
const updateHandler = RouteHandlerFactory.createHandler('update', bookService);
const deleteHandler = RouteHandlerFactory.createHandler('delete', bookService);

// Routes
router.post('/', protect, (req, res) => createHandler.handle(req, res));
router.get('/', (req, res) => listHandler.handle(req, res));
router.get('/:id', (req, res) => readHandler.handle(req, res));
router.put('/:id', protect, (req, res) => updateHandler.handle(req, res));
router.delete('/:id', protect, (req, res) => deleteHandler.handle(req, res));

// Additional query routes
router.get('/author/:author', async (req, res) => {
  try {
    const books = await queryService.findByAuthor(req.params.author);
    res.json({ count: books.length, data: books });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/price-range/:minPrice/:maxPrice', async (req, res) => {
  try {
    const { minPrice, maxPrice } = req.params;
    const books = await queryService.findByPriceRange(
      parseFloat(minPrice),
      parseFloat(maxPrice)
    );
    res.json({ count: books.length, data: books });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-books', protect, async (req, res) => {
  try {
    const books = await queryService.findByOwner(req.user._id);
    res.json({ count: books.length, data: books });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/recent/:limit?', async (req, res) => {
  try {
    const limit = parseInt(req.params.limit) || 10;
    const books = await queryService.findRecent(limit);
    res.json({ count: books.length, data: books });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

// ============================================

