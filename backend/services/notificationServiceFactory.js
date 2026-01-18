import nodemailer from 'nodemailer';
import twilio from 'twilio';
import sgMail from '@sendgrid/mail';

class NotificationServiceFactory {
  static createService(type) {
    const services = {
      email: () => new EmailNotificationService(),
      sms: () => new SMSNotificationService(),
      whatsapp: () => new WhatsAppNotificationService(),
      sendgrid: () => new SendGridEmailService()
    };

    const service = services[type];
    if (!service) {
      throw new Error(`Unknown notification service: ${type}`);
    }

    return service();
  }
}

class BaseNotificationService {
  async send(to, subject, message) {
    throw new Error('send() must be implemented');
  }
}

class EmailNotificationService extends BaseNotificationService {
  constructor() {
    super();
    this.transporter = nodemailer.createTransporter({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  async send(to, subject, message, html = null) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM,
        to,
        subject,
        text: message,
        html: html || message
      };

      const result = await this.transporter.sendMail(mailOptions);
      console.log(`✅ Email sent to ${to}: ${result.messageId}`);
      return { success: true, messageId: result.messageId };
    } catch (error) {
      console.error('❌ Email error:', error);
      return { success: false, error: error.message };
    }
  }

  async sendOrderConfirmation(order, user) {
    const subject = `Order Confirmation - ${order.orderNumber}`;
    const html = this.generateOrderConfirmationHTML(order, user);
    return await this.send(user.email, subject, 'Order Confirmation', html);
  }

  async sendOrderDispatch(order, user) {
    const subject = `Order Dispatched - ${order.orderNumber}`;
    const html = this.generateOrderDispatchHTML(order, user);
    return await this.send(user.email, subject, 'Order Dispatched', html);
  }

  async sendOrderDelivered(order, user) {
    const subject = `Order Delivered - ${order.orderNumber}`;
    const html = this.generateOrderDeliveredHTML(order, user);
    return await this.send(user.email, subject, 'Order Delivered', html);
  }

  generateOrderConfirmationHTML(order, user) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; }
          .header { background: #0ea5e9; color: white; padding: 30px 20px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px 20px; }
          .order-details { background: #f9fafb; padding: 20px; margin: 20px 0; border-radius: 8px; border: 1px solid #e5e7eb; }
          .order-details h2 { margin-top: 0; color: #0ea5e9; }
          .item { border-bottom: 1px solid #e5e7eb; padding: 15px 0; }
          .item:last-child { border-bottom: none; }
          .item-title { font-weight: bold; font-size: 16px; color: #1f2937; }
          .item-author { color: #6b7280; font-size: 14px; }
          .item-price { color: #059669; font-weight: bold; margin-top: 5px; }
          .total-section { background: #ecfdf5; padding: 20px; margin: 20px 0; border-radius: 8px; border: 2px solid #059669; }
          .total { font-size: 24px; font-weight: bold; color: #059669; text-align: right; }
          .address-section { background: #fffbeb; padding: 15px; border-radius: 8px; margin: 20px 0; }
          .address-section h3 { margin-top: 0; color: #d97706; }
          .button { background: #0ea5e9; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; display: inline-block; margin: 20px 0; font-weight: bold; }
          .button:hover { background: #0284c7; }
          .footer { background: #f9fafb; text-align: center; padding: 30px 20px; color: #6b7280; font-size: 14px; border-top: 1px solid #e5e7eb; }
          .footer p { margin: 5px 0; }
          .info-row { display: flex; justify-content: space-between; margin: 10px 0; }
          .info-label { font-weight: bold; color: #4b5563; }
          @media only screen and (max-width: 600px) {
            .container { margin: 0; }
            .content { padding: 20px 15px; }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📚 Order Confirmed!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Thank you for your purchase</p>
          </div>
          
          <div class="content">
            <p style="font-size: 16px;">Hi <strong>${user.username}</strong>,</p>
            <p>Thank you for your order! We've received it and it's being processed. You'll receive another email when your order ships.</p>
            
            <div class="order-details">
              <h2>Order #${order.orderNumber}</h2>
              <div class="info-row">
                <span class="info-label">Order Date:</span>
                <span>${new Date(order.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Status:</span>
                <span style="color: #0ea5e9; font-weight: bold;">${order.status.toUpperCase()}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Payment Method:</span>
                <span>${order.paymentMethod.replace('_', ' ').toUpperCase()}</span>
              </div>
              
              <h3 style="margin-top: 25px; margin-bottom: 15px; color: #1f2937;">Order Items:</h3>
              ${order.items.map(item => `
                <div class="item">
                  <div class="item-title">${item.title}</div>
                  <div class="item-author">by ${item.author}</div>
                  <div class="item-price">
                    Quantity: ${item.quantity} × $${item.price.toFixed(2)} = $${item.subtotal.toFixed(2)}
                  </div>
                </div>
              `).join('')}
            </div>
            
            <div class="total-section">
              <div class="total">Total: $${order.totalAmount.toFixed(2)}</div>
            </div>
            
            <div class="address-section">
              <h3>📍 Shipping Address</h3>
              <p style="margin: 5px 0;">
                <strong>${order.shippingAddress.fullName}</strong><br>
                ${order.shippingAddress.address}<br>
                ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}<br>
                ${order.shippingAddress.country}<br>
                📞 ${order.shippingAddress.phone}
              </p>
            </div>
            
            <center>
              <a href="${process.env.FRONTEND_URL}/orders/${order._id}" class="button">
                View Order Details →
              </a>
            </center>
            
            <p style="margin-top: 30px; font-size: 14px; color: #6b7280;">
              If you have any questions about your order, please contact our support team.
            </p>
          </div>
          
          <div class="footer">
            <p><strong>Need Help?</strong></p>
            <p>Contact us at <a href="mailto:support@bookstore.com" style="color: #0ea5e9;">support@bookstore.com</a></p>
            <p style="margin-top: 20px;">&copy; 2024 Bookstore. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateOrderDispatchHTML(order, user) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; }
          .header { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); color: white; padding: 30px 20px; text-align: center; }
          .content { padding: 30px 20px; }
          .alert { background: #fef3c7; border-left: 5px solid #f59e0b; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .alert h3 { margin-top: 0; color: #d97706; }
          .tracking-box { background: #f0fdf4; border: 2px dashed #059669; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
          .books-list { background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .book-item { padding: 10px; border-bottom: 1px solid #e5e7eb; }
          .book-item:last-child { border-bottom: none; }
          .button { background: #f59e0b; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; display: inline-block; margin: 20px 0; font-weight: bold; }
          .footer { background: #f9fafb; text-align: center; padding: 30px 20px; color: #6b7280; border-top: 1px solid #e5e7eb; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📦 Your Order is on the Way!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Package dispatched successfully</p>
          </div>
          
          <div class="content">
            <p style="font-size: 16px;">Hi <strong>${user.username}</strong>,</p>
            <p>Great news! Your books are on their way to you. Your order has been carefully packed and dispatched.</p>
            
            <div class="alert">
              <h3>📋 Order Details</h3>
              <p style="margin: 5px 0;"><strong>Order Number:</strong> ${order.orderNumber}</p>
              <p style="margin: 5px 0;"><strong>Status:</strong> <span style="color: #f59e0b; font-weight: bold;">SHIPPED</span></p>
              <p style="margin: 5px 0;"><strong>Estimated Delivery:</strong> 3-5 business days</p>
            </div>
            
            <div class="tracking-box">
              <h3 style="color: #059669; margin-top: 0;">✓ Package Dispatched</h3>
              <p style="margin: 10px 0;">Your order is now being delivered</p>
            </div>
            
            <div class="books-list">
              <h3 style="margin-top: 0; color: #1f2937;">📚 Shipped Items:</h3>
              ${order.items.map(item => `
                <div class="book-item">
                  <strong>${item.title}</strong><br>
                  <span style="color: #6b7280;">by ${item.author}</span><br>
                  <span style="color: #059669;">Quantity: ${item.quantity}</span>
                </div>
              `).join('')}
            </div>
            
            <center>
              <a href="${process.env.FRONTEND_URL}/orders/${order._id}" class="button">
                Track Your Order →
              </a>
            </center>
            
            <p style="margin-top: 30px; padding: 15px; background: #eff6ff; border-radius: 8px; font-size: 14px;">
              <strong>💡 Tip:</strong> Keep an eye on your phone for delivery updates. The courier will contact you before delivery.
            </p>
          </div>
          
          <div class="footer">
            <p>Questions about your delivery?</p>
            <p>Contact us at <a href="mailto:support@bookstore.com" style="color: #f59e0b;">support@bookstore.com</a></p>
            <p style="margin-top: 20px;">&copy; 2024 Bookstore. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  generateOrderDeliveredHTML(order, user) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f4f4; }
          .container { max-width: 600px; margin: 20px auto; background: white; }
          .header { background: linear-gradient(135deg, #059669 0%, #047857 100%); color: white; padding: 30px 20px; text-align: center; }
          .content { padding: 30px 20px; text-align: center; }
          .success { background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%); border: 3px solid #059669; padding: 30px; margin: 20px 0; border-radius: 12px; }
          .success h2 { color: #047857; margin: 0; font-size: 28px; }
          .checkmark { font-size: 60px; color: #059669; margin: 20px 0; }
          .button { background: #059669; color: white; padding: 15px 40px; text-decoration: none; border-radius: 8px; display: inline-block; margin: 10px; font-weight: bold; }
          .button-secondary { background: #0ea5e9; }
          .footer { background: #f9fafb; text-align: center; padding: 30px 20px; color: #6b7280; border-top: 1px solid #e5e7eb; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Delivery Confirmed!</h1>
            <p style="margin: 10px 0 0 0; font-size: 16px;">Your books have arrived</p>
          </div>
          
          <div class="content">
            <div class="success">
              <div class="checkmark">🎉</div>
              <h2>Successfully Delivered!</h2>
              <p style="font-size: 18px; margin: 10px 0;">Order #${order.orderNumber}</p>
              <p style="color: #6b7280;">Delivered on ${new Date().toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</p>
            </div>
            
            <p style="font-size: 16px;">Hi <strong>${user.username}</strong>,</p>
            <p style="font-size: 16px;">Your order has been delivered successfully! We hope you enjoy your new books. 📚</p>
            
            <div style="margin: 30px 0;">
              <p style="font-size: 18px; font-weight: bold; color: #1f2937;">How was your experience?</p>
              <p style="color: #6b7280;">Your feedback helps us improve</p>
            </div>
            
            <a href="${process.env.FRONTEND_URL}/orders/${order._id}/review" class="button">
              ⭐ Leave a Review
            </a>
            <a href="${process.env.FRONTEND_URL}" class="button button-secondary">
              📚 Shop More Books
            </a>
            
            <div style="margin-top: 40px; padding: 20px; background: #fef3c7; border-radius: 8px;">
              <p style="margin: 0; font-size: 14px; color: #78350f;">
                <strong>💰 Special Offer!</strong><br>
                Get 10% off your next order with code: <strong>THANKYOU10</strong>
              </p>
            </div>
          </div>
          
          <div class="footer">
            <p style="font-size: 16px;"><strong>Thank you for shopping with us!</strong></p>
            <p>We appreciate your business 💚</p>
            <p style="margin-top: 20px;">&copy; 2024 Bookstore. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

class SMSNotificationService extends BaseNotificationService {
  constructor() {
    super();
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      console.warn('⚠️ Twilio credentials not configured. SMS disabled.');
      this.client = null;
      return;
    }
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER;
  }

  async send(to, message) {
    if (!this.client) {
      console.log('📱 SMS skipped (not configured):', message);
      return { success: false, error: 'SMS not configured' };
    }

    try {
      const result = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: to
      });

      console.log(`✅ SMS sent to ${to}: ${result.sid}`);
      return { success: true, sid: result.sid };
    } catch (error) {
      console.error('❌ SMS error:', error.message);
      return { success: false, error: error.message };
    }
  }

  async sendOrderConfirmation(order, user) {
    const message = `Hi ${user.username}! Your order #${order.orderNumber} has been confirmed. Total: $${order.totalAmount.toFixed(2)}. Track: ${process.env.FRONTEND_URL}/orders/${order._id}`;
    return await this.send(order.shippingAddress.phone, message);
  }

  async sendOrderDispatch(order, user) {
    const message = `📦 Your order #${order.orderNumber} has been dispatched! Arriving in 3-5 days. Track: ${process.env.FRONTEND_URL}/orders/${order._id}`;
    return await this.send(order.shippingAddress.phone, message);
  }

  async sendOrderDelivered(order, user) {
    const message = `✅ Order #${order.orderNumber} delivered! Enjoy your books 📚. Review: ${process.env.FRONTEND_URL}/orders/${order._id}/review`;
    return await this.send(order.shippingAddress.phone, message);
  }
}

class WhatsAppNotificationService extends BaseNotificationService {
  constructor() {
    super();
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      this.client = null;
      return;
    }
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886';
  }

  async send(to, message) {
    if (!this.client) {
      return { success: false, error: 'WhatsApp not configured' };
    }

    try {
      const whatsappNumber = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;
      
      const result = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: whatsappNumber
      });

      console.log(`✅ WhatsApp sent to ${to}: ${result.sid}`);
      return { success: true, sid: result.sid };
    } catch (error) {
      console.error('❌ WhatsApp error:', error.message);
      return { success: false, error: error.message };
    }
  }
}

class SendGridEmailService extends BaseNotificationService {
  constructor() {
    super();
    if (process.env.SENDGRID_API_KEY) {
      sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    }
  }

  async send(to, subject, message, html = null) {
    try {
      const msg = {
        to,
        from: process.env.EMAIL_FROM,
        subject,
        text: message,
        html: html || message
      };

      await sgMail.send(msg);
      console.log(`✅ SendGrid email sent to ${to}`);
      return { success: true };
    } catch (error) {
      console.error('❌ SendGrid error:', error.message);
      return { success: false, error: error.message };
    }
  }
}

export default NotificationServiceFactory;