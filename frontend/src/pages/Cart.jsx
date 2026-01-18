import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { CartApiServiceFactory } from '../components/cartServiceFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import Spinner from '../components/Spinner';
import { MdDelete, MdAdd, MdRemove, MdShoppingCart } from 'react-icons/md';

const Cart = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const cartService = CartApiServiceFactory.createService();
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const data = await cartService.getCart();
      setCart(data);
    } catch (error) {
      notifier.error('Failed to load cart');
    }
    setLoading(false);
  };

  const handleUpdateQuantity = async (bookId, newQuantity) => {
    try {
      const data = await cartService.updateQuantity(bookId, newQuantity);
      setCart(data);
      notifier.success('Quantity updated');
    } catch (error) {
      notifier.error('Failed to update quantity');
    }
  };

  const handleRemove = async (bookId) => {
    try {
      const data = await cartService.removeFromCart(bookId);
      setCart(data);
      notifier.success('Item removed from cart');
    } catch (error) {
      notifier.error('Failed to remove item');
    }
  };

  const handleClearCart = async () => {
    try {
      await cartService.clearCart();
      setCart({ items: [], totalAmount: 0 });
      notifier.success('Cart cleared');
    } catch (error) {
      notifier.error('Failed to clear cart');
    }
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (loading) return <Spinner />;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="p-4 max-w-4xl mx-auto text-center">
        <MdShoppingCart className="text-9xl text-gray-300 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-4">Your Cart is Empty</h1>
        <p className="text-gray-600 mb-6">Add some books to get started!</p>
        <button
          onClick={() => navigate('/')}
          className="bg-sky-600 text-white px-8 py-3 rounded-lg hover:bg-sky-700 font-semibold"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Shopping Cart ({cart.items.length} items)</h1>
        <button
          onClick={handleClearCart}
          className="text-red-600 hover:text-red-800 font-semibold"
        >
          Clear Cart
        </button>
      </div>
      
      <div className="space-y-4 mb-6">
        {cart.items.map((item) => (
          <div key={item._id} className="border rounded-lg p-4 flex gap-4 items-center hover:shadow-lg transition-shadow">
            <div className="flex-1">
              <h3 className="text-xl font-bold text-gray-800">{item.book.title}</h3>
              <p className="text-gray-600">by {item.book.author}</p>
              <p className="text-green-600 font-semibold text-lg mt-2">${item.price.toFixed(2)}</p>
            </div>
            
            <div className="flex items-center gap-3 bg-gray-100 rounded-lg p-2">
              <button
                onClick={() => handleUpdateQuantity(item.book._id, item.quantity - 1)}
                className="p-2 bg-white rounded hover:bg-gray-200 transition-colors"
                disabled={item.quantity <= 1}
              >
                <MdRemove className="text-xl" />
              </button>
              <span className="px-4 font-semibold text-lg">{item.quantity}</span>
              <button
                onClick={() => handleUpdateQuantity(item.book._id, item.quantity + 1)}
                className="p-2 bg-white rounded hover:bg-gray-200 transition-colors"
              >
                <MdAdd className="text-xl" />
              </button>
            </div>
            
            <div className="flex flex-col justify-between items-end gap-4">
              <p className="font-bold text-xl text-gray-800">
                ${(item.price * item.quantity).toFixed(2)}
              </p>
              <button
                onClick={() => handleRemove(item.book._id)}
                className="text-red-600 hover:text-red-800 p-2"
              >
                <MdDelete size={28} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t-2 pt-6">
        <div className="flex justify-between items-center text-2xl font-bold mb-6">
          <span>Total:</span>
          <span className="text-green-600">${cart.totalAmount.toFixed(2)}</span>
        </div>
        
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 font-semibold"
          >
            Continue Shopping
          </button>
          <button
            onClick={handleCheckout}
            className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 font-semibold text-lg"
          >
            Proceed to Checkout →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;