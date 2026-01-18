import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { CartApiServiceFactory } from '../components/cartServiceFactory';
import { OrderApiServiceFactory } from '../components/orderServiceFactory';
import NotificationServiceFactory from '../components/notificationServiceFactory';
import FormStateFactory from '../components/formStateFactory';
import Spinner from '../components/Spinner';
import { MdCreditCard, MdLocalShipping } from 'react-icons/md';

const Checkout = () => {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const cartService = CartApiServiceFactory.createService();
  const orderService = OrderApiServiceFactory.createService();
  const notifier = NotificationServiceFactory.createService('snackbar', enqueueSnackbar);

  const formStateManager = FormStateFactory.createFormState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    phone: '',
    paymentMethod: 'credit_card'
  });

  const { formData, updateField } = formStateManager.useFormState();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const data = await cartService.getCart();
      if (!data || data.items.length === 0) {
        notifier.error('Your cart is empty');
        navigate('/cart');
        return;
      }
      setCart(data);
    } catch (error) {
      notifier.error('Failed to load cart');
      navigate('/cart');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      const order = await orderService.createOrder({
        shippingAddress: {
          fullName: formData.fullName,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country,
          phone: formData.phone
        },
        paymentMethod: formData.paymentMethod
      });

      notifier.success('Order placed successfully!');
      navigate(`/orders/${order._id}`);
    } catch (error) {
      notifier.error('Failed to place order');
    }
    
    setProcessing(false);
  };

  if (loading) return <Spinner />;
  if (!cart) return null;

  const subtotal = cart.totalAmount || 0;
  const tax = subtotal * 0.1;
  const shipping = subtotal >= 50 ? 0 : 5.99;
  const total = subtotal + tax + shipping;

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-center">Checkout</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Shipping & Payment Form */}
        <div className="border rounded-xl p-6 shadow-lg">
          <div className="flex items-center gap-2 mb-6">
            <MdLocalShipping className="text-3xl text-sky-600" />
            <h2 className="text-2xl font-bold">Shipping Information</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Full Name *
              </label>
              <input
                type="text"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Address *
              </label>
              <input
                type="text"
                placeholder="123 Main Street"
                value={formData.address}
                onChange={(e) => updateField('address', e.target.value)}
                className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  City *
                </label>
                <input
                  type="text"
                  placeholder="New York"
                  value={formData.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  State *
                </label>
                <input
                  type="text"
                  placeholder="NY"
                  value={formData.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  ZIP Code *
                </label>
                <input
                  type="text"
                  placeholder="10001"
                  value={formData.zipCode}
                  onChange={(e) => updateField('zipCode', e.target.value)}
                  className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Country *
                </label>
                <input
                  type="text"
                  placeholder="USA"
                  value={formData.country}
                  onChange={(e) => updateField('country', e.target.value)}
                  className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">
                Phone *
              </label>
              <input
                type="tel"
                placeholder="+1 (555) 123-4567"
                value={formData.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
                required
              />
            </div>

            <div className="flex items-center gap-2 mt-6 pt-6 border-t">
              <MdCreditCard className="text-3xl text-sky-600" />
              <h3 className="text-xl font-bold">Payment Method</h3>
            </div>

            <select
              value={formData.paymentMethod}
              onChange={(e) => updateField('paymentMethod', e.target.value)}
              className="w-full border-2 border-gray-300 px-4 py-3 rounded-lg focus:border-sky-500 focus:outline-none"
            >
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              <option value="paypal">PayPal</option>
              <option value="cash_on_delivery">Cash on Delivery</option>
            </select>

            <button
              type="submit"
              disabled={processing}
              className="w-full bg-green-600 text-white py-4 rounded-lg hover:bg-green-700 font-bold text-lg mt-6 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : 'Place Order'}
            </button>
          </form>
        </div>

        {/* Order Summary */}
        <div className="border rounded-xl p-6 shadow-lg h-fit sticky top-4">
          <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
          
          <div className="space-y-3 mb-6 max-h-64 overflow-y-auto">
            {cart.items.map((item) => (
              <div key={item._id} className="flex justify-between items-center border-b pb-3">
                <div className="flex-1">
                  <p className="font-semibold">{item.book.title}</p>
                  <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                </div>
                <p className="font-bold">${(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>
          
          <div className="border-t-2 pt-4 space-y-3">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal:</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Tax (10%):</span>
              <span className="font-semibold">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Shipping:</span>
              <span className="font-semibold">
                {shipping === 0 ? (
                  <span className="text-green-600">FREE</span>
                ) : (
                  `$${shipping.toFixed(2)}`
                )}
              </span>
            </div>
            {shipping > 0 && (
              <p className="text-sm text-gray-600">
                💡 Add ${(50 - subtotal).toFixed(2)} more for free shipping!
              </p>
            )}
            <div className="flex justify-between text-2xl font-bold border-t-2 pt-4">
              <span>Total:</span>
              <span className="text-green-600">${total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/cart')}
            className="w-full mt-6 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 font-semibold"
          >
            ← Back to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;