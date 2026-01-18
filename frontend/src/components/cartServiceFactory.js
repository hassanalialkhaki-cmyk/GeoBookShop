class CartApiServiceFactory {
  static createService() {
    return new CartApiService();
  }
}

class CartApiService {
  constructor() {
    this.baseURL = 'http://localhost:3000';
  }

  async getCart() {
    const response = await fetch(`${this.baseURL}/cart`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to fetch cart');
    return await response.json();
  }

  async addToCart(bookId, quantity = 1) {
    const response = await fetch(`${this.baseURL}/cart/add`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ bookId, quantity })
    });
    if (!response.ok) throw new Error('Failed to add to cart');
    return await response.json();
  }

  async updateQuantity(bookId, quantity) {
    const response = await fetch(`${this.baseURL}/cart/update`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ bookId, quantity })
    });
    if (!response.ok) throw new Error('Failed to update quantity');
    return await response.json();
  }

  async removeFromCart(bookId) {
    const response = await fetch(`${this.baseURL}/cart/remove/${bookId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to remove from cart');
    return await response.json();
  }

  async clearCart() {
    const response = await fetch(`${this.baseURL}/cart/clear`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    if (!response.ok) throw new Error('Failed to clear cart');
    return await response.json();
  }
}

export { CartApiServiceFactory, CartApiService };