// auth.js (Refactored)
import express from 'express';
import { 
  registerUser, 
  loginUser,
  logoutUser,
  refreshToken
} from '../controllers/authController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Route Handler Factory for Auth
class AuthRouteFactory {
  static createRoute(type) {
    const routes = {
      public: () => this.createPublicRoutes(),
      protected: () => this.createProtectedRoutes(),
      admin: () => this.createAdminRoutes()
    };

    const route = routes[type];
    if (!route) {
      throw new Error(`Unknown route type: ${type}`);
    }

    return route();
  }

  static createPublicRoutes() {
    const publicRouter = express.Router();
    
    publicRouter.post('/register', registerUser);
    publicRouter.post('/login', loginUser);
    publicRouter.post('/logout', logoutUser);
    publicRouter.post('/refresh-token', refreshToken);

    return publicRouter;
  }

  static createProtectedRoutes() {
    const protectedRouter = express.Router();
    
    protectedRouter.use(protect); // Apply protection to all routes

    protectedRouter.get('/profile', (req, res) => {
      res.json({
        user: req.user.getPublicProfile()
      });
    });

    protectedRouter.put('/profile', async (req, res) => {
      try {
        const { username, email, profile } = req.body;
        
        if (username) req.user.username = username;
        if (email) req.user.email = email;
        if (profile) req.user.profile = { ...req.user.profile, ...profile };

        await req.user.save();

        res.json({
          message: 'Profile updated successfully',
          user: req.user.getPublicProfile()
        });
      } catch (error) {
        res.status(400).json({ message: error.message });
      }
    });

    protectedRouter.post('/change-password', async (req, res) => {
      try {
        const { currentPassword, newPassword } = req.body;

        // Verify current password
        const isMatch = await req.user.comparePassword(currentPassword);
        if (!isMatch) {
          return res.status(401).json({ 
            message: 'Current password is incorrect' 
          });
        }

        // Update password
        req.user.password = newPassword;
        await req.user.save();

        res.json({ message: 'Password changed successfully' });
      } catch (error) {
        res.status(400).json({ message: error.message });
      }
    });

    return protectedRouter;
  }

  static createAdminRoutes() {
    const adminRouter = express.Router();
    
    adminRouter.use(protect, admin); // Apply protection and admin check

    adminRouter.get('/dashboard', (req, res) => {
      res.json({ 
        message: 'Welcome to admin dashboard',
        user: req.user.getPublicProfile()
      });
    });

    adminRouter.get('/users', async (req, res) => {
      try {
        const User = req.user.constructor; // Get User model
        const users = await User.find().select('-password');
        res.json({ count: users.length, data: users });
      } catch (error) {
        res.status(500).json({ message: error.message });
      }
    });

    adminRouter.get('/statistics', async (req, res) => {
      try {
        const User = req.user.constructor;
        const stats = await User.getStatistics();
        res.json(stats);
      } catch (error) {
        res.status(500).json({ message: error.message });
      }
    });

    adminRouter.delete('/users/:id', async (req, res) => {
      try {
        const User = req.user.constructor;
        const user = await User.findById(req.params.id);

        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }

        await user.deleteOne();
        res.json({ message: 'User deleted successfully' });
      } catch (error) {
        res.status(500).json({ message: error.message });
      }
    });

    adminRouter.put('/users/:id/role', async (req, res) => {
      try {
        const User = req.user.constructor;
        const { role } = req.body;

        const user = await User.findById(req.params.id);
        if (!user) {
          return res.status(404).json({ message: 'User not found' });
        }

        user.role = role;
        await user.save();

        res.json({ 
          message: 'User role updated successfully',
          user: user.getPublicProfile()
        });
      } catch (error) {
        res.status(400).json({ message: error.message });
      }
    });

    return adminRouter;
  }
}

// Mount routes
router.use('/', AuthRouteFactory.createRoute('public'));
router.use('/', AuthRouteFactory.createRoute('protected'));
router.use('/admin', AuthRouteFactory.createRoute('admin'));

export default router;