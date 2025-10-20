const mongoose = require('mongoose');
const OrderSchema = new mongoose.Schema({
  orderId: String, // internal unique id
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  items: [{ productId: String, qty: Number, price: Number }],
  total: Number,
  customer: { name:String, email:String, phone:String, address:String },
  status: { type:String, default:'pending' },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Order', OrderSchema);
