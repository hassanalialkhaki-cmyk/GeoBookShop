class OrderApiServiceFactory {
  static createService() {
    return new OrderApiService();
  }
}

class OrderApiService {
  constructor() {
    this.baseURL = 'http://localhost:3000';
  }

  async createOrder(orderData) {
    const response = await fetch(`${this.baseURL}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(orderData)
    });
    if (!response.ok) throw new Error('Failed to create order');
    return await response.json();
  }

  async getOrders() {
    const response = await fetch(`${this.baseURL}/orders`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch orders');
    return await response.json();
  }

  async getOrder(orderId) {
    const response = await fetch(`${this.baseURL}/orders/${orderId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch order');
    return await response.json();
  }

  async cancelOrder(orderId) {
    const response = await fetch(`${this.baseURL}/orders/${orderId}/cancel`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to cancel order');
    return await response.json();
  }
}

export { OrderApiServiceFactory, OrderApiService };