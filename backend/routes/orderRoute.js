// ============================================
// backend/routes/orderRoute.js - COMPLETE FILE
// ============================================

import express from 'express';
import { protect, admin } from '../middleware/authMiddleware.js';
import { OrderServiceFactory } from '../services/orderService.js';

const router = express.Router();

// Apply authentication to all order routes
router.use(protect);

// ============================================
// USER ROUTES
// ============================================

/**
 * @route   POST /orders
 * @desc    Create a new order from cart
 * @access  Private (Authenticated users only)
 * @body    { shippingAddress: {...}, paymentMethod: "credit_card" }
 */
router.post('/', async (req, res) => {
  try {
    const service = OrderServiceFactory.createService('creation');
    const order = await service.createOrder(req.user._id, req.body);
    
    res.status(201).json({
      message: 'Order created successfully',
      order
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(400).json({ 
      message: error.message || 'Failed to create order' 
    });
  }
});

/**
 * @route   GET /orders
 * @desc    Get all orders for the logged-in user
 * @access  Private
 * @returns Array of orders
 */
router.get('/', async (req, res) => {
  try {
    const service = OrderServiceFactory.createService('management');
    const orders = await service.getOrders(req.user._id);
    
    res.json({
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to fetch orders' 
    });
  }
});

/**
 * @route   GET /orders/:id
 * @desc    Get a single order by ID
 * @access  Private (User can only access their own orders)
 * @params  id - Order ID
 */
router.get('/:id', async (req, res) => {
  try {
    const service = OrderServiceFactory.createService('management');
    const order = await service.getOrder(req.params.id, req.user._id);
    
    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(404).json({ 
      message: error.message || 'Order not found' 
    });
  }
});

/**
 * @route   PUT /orders/:id/cancel
 * @desc    Cancel an order (only if status is 'pending')
 * @access  Private
 * @params  id - Order ID
 */
router.put('/:id/cancel', async (req, res) => {
  try {
    const service = OrderServiceFactory.createService('management');
    const order = await service.cancelOrder(req.params.id, req.user._id);
    
    res.json({
      message: 'Order cancelled successfully',
      order
    });
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(400).json({ 
      message: error.message || 'Failed to cancel order' 
    });
  }
});

// ============================================
// ADMIN ROUTES
// ============================================

/**
 * @route   GET /orders/admin/all
 * @desc    Get all orders in the system (Admin only)
 * @access  Private + Admin
 * @query   status - Filter by status (optional)
 * @query   limit - Number of orders to return (optional)
 */
router.get('/admin/all', admin, async (req, res) => {
  try {
    const { status, limit } = req.query;
    
    let query = {};
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('user', 'username email')
      .populate('items.book')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit) || 100);

    res.json({
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error('Admin get all orders error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to fetch orders' 
    });
  }
});

/**
 * @route   GET /orders/admin/statistics
 * @desc    Get order statistics (Admin only)
 * @access  Private + Admin
 */
router.get('/admin/statistics', admin, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const processingOrders = await Order.countDocuments({ status: 'processing' });
    const shippedOrders = await Order.countDocuments({ status: 'shipped' });
    const deliveredOrders = await Order.countDocuments({ status: 'delivered' });
    const cancelledOrders = await Order.countDocuments({ status: 'cancelled' });

    // Calculate total revenue
    const revenueData = await Order.aggregate([
      { $match: { status: { $in: ['delivered', 'shipped', 'processing'] } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);

    const totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

    res.json({
      totalOrders,
      pendingOrders,
      processingOrders,
      shippedOrders,
      deliveredOrders,
      cancelledOrders,
      totalRevenue: totalRevenue.toFixed(2)
    });
  } catch (error) {
    console.error('Admin statistics error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to fetch statistics' 
    });
  }
});

/**
 * @route   PUT /orders/:id/status
 * @desc    Update order status (Admin only) - Triggers notifications
 * @access  Private + Admin
 * @params  id - Order ID
 * @body    { status: "shipped" | "delivered" | "processing" | "cancelled" }
 */
router.put('/:id/status', admin, async (req, res) => {
  try {
    const { status } = req.body;
    
    // Validate status
    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
      });
    }

    const service = OrderServiceFactory.createService('management');
    const order = await service.updateOrderStatus(req.params.id, status);
    
    res.json({ 
      message: `Order status updated to ${status}. Customer has been notified via Email and SMS.`,
      order 
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(400).json({ 
      message: error.message || 'Failed to update order status' 
    });
  }
});

/**
 * @route   GET /orders/admin/user/:userId
 * @desc    Get all orders for a specific user (Admin only)
 * @access  Private + Admin
 * @params  userId - User ID
 */
router.get('/admin/user/:userId', admin, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.params.userId })
      .populate('items.book')
      .sort({ createdAt: -1 });

    res.json({
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error('Admin get user orders error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to fetch user orders' 
    });
  }
});

/**
 * @route   DELETE /orders/:id
 * @desc    Delete an order (Admin only - use with caution)
 * @access  Private + Admin
 * @params  id - Order ID
 */
router.delete('/:id', admin, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    await order.deleteOne();
    
    res.json({ 
      message: 'Order deleted successfully',
      deletedOrderId: req.params.id
    });
  } catch (error) {
    console.error('Delete order error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to delete order' 
    });
  }
});

/**
 * @route   PUT /orders/:id/payment-status
 * @desc    Update payment status (Admin only)
 * @access  Private + Admin
 * @params  id - Order ID
 * @body    { paymentStatus: "paid" | "failed" | "refunded" }
 */
router.put('/:id/payment-status', admin, async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    
    const validPaymentStatuses = ['pending', 'paid', 'failed', 'refunded'];
    if (!validPaymentStatuses.includes(paymentStatus)) {
      return res.status(400).json({ 
        message: `Invalid payment status. Must be one of: ${validPaymentStatuses.join(', ')}` 
      });
    }

    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.paymentStatus = paymentStatus;
    await order.save();
    
    res.json({ 
      message: `Payment status updated to ${paymentStatus}`,
      order 
    });
  } catch (error) {
    console.error('Update payment status error:', error);
    res.status(400).json({ 
      message: error.message || 'Failed to update payment status' 
    });
  }
});

/**
 * @route   GET /orders/admin/pending
 * @desc    Get all pending orders (Admin only)
 * @access  Private + Admin
 */
router.get('/admin/pending', admin, async (req, res) => {
  try {
    const orders = await Order.find({ status: 'pending' })
      .populate('user', 'username email')
      .populate('items.book')
      .sort({ createdAt: -1 });

    res.json({
      count: orders.length,
      orders
    });
  } catch (error) {
    console.error('Get pending orders error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to fetch pending orders' 
    });
  }
});

/**
 * @route   POST /orders/:id/resend-notification
 * @desc    Resend order notification (Admin only)
 * @access  Private + Admin
 * @params  id - Order ID
 * @body    { type: "confirmation" | "dispatch" | "delivery" }
 */
router.post('/:id/resend-notification', admin, async (req, res) => {
  try {
    const { type } = req.body;
    const order = await Order.findById(req.params.id).populate('user');
    
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const OrderNotificationService = (await import('../services/orderNotificationService.js')).default;
    const notificationService = new OrderNotificationService();

    let result;
    switch(type) {
      case 'confirmation':
        result = await notificationService.notifyOrderCreated(order, order.user);
        break;
      case 'dispatch':
        result = await notificationService.notifyOrderDispatched(order, order.user);
        break;
      case 'delivery':
        result = await notificationService.notifyOrderDelivered(order, order.user);
        break;
      default:
        return res.status(400).json({ message: 'Invalid notification type' });
    }
    
    res.json({ 
      message: `${type} notification resent successfully`,
      result
    });
  } catch (error) {
    console.error('Resend notification error:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to resend notification' 
    });
  }
});

// Import Order model for admin routes
import { Order } from '../models/orderModel.js';

export default router;

// ============================================
// USAGE EXAMPLES
// ============================================

/*
=== USER ENDPOINTS ===

1. Create Order:
POST http://localhost:3000/orders
Authorization: Bearer <user-token>
Content-Type: application/json

{
  "shippingAddress": {
    "fullName": "John Doe",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA",
    "phone": "+1234567890"
  },
  "paymentMethod": "credit_card"
}

2. Get My Orders:
GET http://localhost:3000/orders
Authorization: Bearer <user-token>

3. Get Single Order:
GET http://localhost:3000/orders/6507f1234567890abcdef123
Authorization: Bearer <user-token>

4. Cancel Order:
PUT http://localhost:3000/orders/6507f1234567890abcdef123/cancel
Authorization: Bearer <user-token>

=== ADMIN ENDPOINTS ===

1. Get All Orders:
GET http://localhost:3000/orders/admin/all
Authorization: Bearer <admin-token>

2. Get All Orders with Status Filter:
GET http://localhost:3000/orders/admin/all?status=pending&limit=50
Authorization: Bearer <admin-token>

3. Get Order Statistics:
GET http://localhost:3000/orders/admin/statistics
Authorization: Bearer <admin-token>

4. Update Order Status (Sends Email + SMS):
PUT http://localhost:3000/orders/6507f1234567890abcdef123/status
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "status": "shipped"
}

5. Get Pending Orders:
GET http://localhost:3000/orders/admin/pending
Authorization: Bearer <admin-token>

6. Get User's Orders:
GET http://localhost:3000/orders/admin/user/6507f1234567890abcdef456
Authorization: Bearer <admin-token>

7. Update Payment Status:
PUT http://localhost:3000/orders/6507f1234567890abcdef123/payment-status
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "paymentStatus": "paid"
}

8. Delete Order:
DELETE http://localhost:3000/orders/6507f1234567890abcdef123
Authorization: Bearer <admin-token>

9. Resend Notification:
POST http://localhost:3000/orders/6507f1234567890abcdef123/resend-notification
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "type": "dispatch"
}

=== RESPONSE EXAMPLES ===

Success Response (Create Order):
{
  "message": "Order created successfully",
  "order": {
    "_id": "6507f1234567890abcdef123",
    "orderNumber": "ORD-1234567890-123",
    "user": "6507f1234567890abcdef456",
    "items": [...],
    "totalAmount": 49.99,
    "status": "pending",
    "paymentStatus": "pending",
    "shippingAddress": {...},
    "paymentMethod": "credit_card",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}

Success Response (Get All Orders):
{
  "count": 15,
  "orders": [...]
}

Success Response (Update Status):
{
  "message": "Order status updated to shipped. Customer has been notified via Email and SMS.",
  "order": {...}
}

Error Response:
{
  "message": "Order not found"
}

=== ORDER STATUS FLOW ===

pending → processing → shipped → delivered
         ↓
      cancelled

=== PAYMENT STATUS OPTIONS ===

- pending
- paid
- failed
- refunded

=== NOTIFICATION TRIGGERS ===

1. Order Created → Confirmation Email + SMS
2. Status = "shipped" → Dispatch Email + SMS
3. Status = "delivered" → Delivery Email + SMS

*/