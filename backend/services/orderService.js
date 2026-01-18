import { Order } from '../models/orderModel.js';
import { Cart } from '../models/cartModel.js';
import User from '../models/User.js';
import OrderNotificationService from './orderNotificationService.js';

class OrderServiceFactory {
  static createService(type) {
    const services = {
      creation: () => new OrderCreationService(),
      management: () => new OrderManagementService()
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown service type: ${type}`);
    }

    return service();
  }
}

class OrderCreationService {
  constructor() {
    this.notificationService = new OrderNotificationService();
  }

  async createOrder(userId, orderData) {
    const cart = await Cart.findOne({ user: userId }).populate('items.book');
    
    if (!cart || cart.items.length === 0) {
      throw new Error('Cart is empty');
    }

    const orderItems = cart.items.map(item => ({
      book: item.book._id,
      title: item.book.title,
      author: item.book.author,
      quantity: item.quantity,
      price: item.price,
      subtotal: item.price * item.quantity
    }));

    const order = await Order.create({
      orderNumber: Order.generateOrderNumber(),
      user: userId,
      items: orderItems,
      totalAmount: cart.totalAmount,
      shippingAddress: orderData.shippingAddress,
      paymentMethod: orderData.paymentMethod,
      status: 'pending',
      paymentStatus: 'pending'
    });

    // Send notifications
    const user = await User.findById(userId);
    await this.notificationService.notifyOrderCreated(order, user);

    // Clear cart
    cart.clear();
    await cart.save();

    return await order.populate('items.book');
  }
}

class OrderManagementService {
  constructor() {
    this.notificationService = new OrderNotificationService();
  }

  async getOrders(userId) {
    return await Order.find({ user: userId })
      .populate('items.book')
      .sort({ createdAt: -1 });
  }

  async getOrder(orderId, userId) {
    const order = await Order.findOne({ _id: orderId, user: userId })
      .populate('items.book');
    
    if (!order) {
      throw new Error('Order not found');
    }

    return order;
  }

  async updateOrderStatus(orderId, status) {
    const order = await Order.findById(orderId).populate('user');
    
    if (!order) {
      throw new Error('Order not found');
    }

    const oldStatus = order.status;
    order.status = status;
    await order.save();

    // Send notifications based on status
    if (status === 'shipped' && oldStatus !== 'shipped') {
      await this.notificationService.notifyOrderDispatched(order, order.user);
    } else if (status === 'delivered' && oldStatus !== 'delivered') {
      await this.notificationService.notifyOrderDelivered(order, order.user);
    }

    return order;
  }

  async cancelOrder(orderId, userId) {
    const order = await Order.findOne({ _id: orderId, user: userId });
    
    if (!order) {
      throw new Error('Order not found');
    }

    if (order.status !== 'pending') {
      throw new Error('Cannot cancel order in current status');
    }

    order.status = 'cancelled';
    await order.save();

    return order;
  }
}

export { OrderServiceFactory, OrderCreationService, OrderManagementService };