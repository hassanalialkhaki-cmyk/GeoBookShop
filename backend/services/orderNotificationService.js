import NotificationServiceFactory from './notificationServiceFactory.js';

class OrderNotificationService {
  constructor() {
    this.emailService = NotificationServiceFactory.createService('email');
    this.smsService = NotificationServiceFactory.createService('sms');
  }

  async notifyOrderCreated(order, user) {
    const results = [];

    try {
      const emailResult = await this.emailService.sendOrderConfirmation(order, user);
      results.push({ type: 'email', ...emailResult });
    } catch (error) {
      console.error('Email notification failed:', error);
    }

    if (order.shippingAddress?.phone) {
      try {
        const smsResult = await this.smsService.sendOrderConfirmation(order, user);
        results.push({ type: 'sms', ...smsResult });
      } catch (error) {
        console.error('SMS notification failed:', error);
      }
    }

    return results;
  }

  async notifyOrderDispatched(order, user) {
    const results = [];

    try {
      const emailResult = await this.emailService.sendOrderDispatch(order, user);
      results.push({ type: 'email', ...emailResult });
    } catch (error) {
      console.error('Email notification failed:', error);
    }

    if (order.shippingAddress?.phone) {
      try {
        const smsResult = await this.smsService.sendOrderDispatch(order, user);
        results.push({ type: 'sms', ...smsResult });
      } catch (error) {
        console.error('SMS notification failed:', error);
      }
    }

    return results;
  }

  async notifyOrderDelivered(order, user) {
    const results = [];

    try {
      const emailResult = await this.emailService.sendOrderDelivered(order, user);
      results.push({ type: 'email', ...emailResult });
    } catch (error) {
      console.error('Email notification failed:', error);
    }

    if (order.shippingAddress?.phone) {
      try {
        const smsResult = await this.smsService.sendOrderDelivered(order, user);
        results.push({ type: 'sms', ...smsResult });
      } catch (error) {
        console.error('SMS notification failed:', error);
      }
    }

    return results;
  }
}

export default OrderNotificationService;