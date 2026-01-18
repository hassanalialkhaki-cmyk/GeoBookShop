import mongoose from 'mongoose';

class CartSchemaFactory {
  static createSchema() {
    const cartItemSchema = new mongoose.Schema({
      book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
      },
      price: {
        type: Number,
        required: true
      }
    });

    const cartSchema = new mongoose.Schema({
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
      },
      items: [cartItemSchema],
      totalAmount: {
        type: Number,
        default: 0
      }
    }, { timestamps: true });

    // Calculate total amount before saving
    cartSchema.pre('save', function(next) {
      this.totalAmount = this.items.reduce((total, item) => {
        return total + (item.price * item.quantity);
      }, 0);
      next();
    });

    // Methods
    cartSchema.methods.addItem = function(bookId, price, quantity = 1) {
      const existingItem = this.items.find(
        item => item.book.toString() === bookId.toString()
      );

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        this.items.push({ book: bookId, price, quantity });
      }
    };

    cartSchema.methods.removeItem = function(bookId) {
      this.items = this.items.filter(
        item => item.book.toString() !== bookId.toString()
      );
    };

    cartSchema.methods.updateQuantity = function(bookId, quantity) {
      const item = this.items.find(
        item => item.book.toString() === bookId.toString()
      );
      if (item) {
        item.quantity = quantity;
      }
    };

    cartSchema.methods.clear = function() {
      this.items = [];
      this.totalAmount = 0;
    };

    return cartSchema;
  }
}

export const Cart = mongoose.model('Cart', CartSchemaFactory.createSchema());