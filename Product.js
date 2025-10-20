const mongoose = require('mongoose');
const ProductSchema = new mongoose.Schema({
  title: String,
  desc: String,
  price: Number,
  category: String,
  img: String, // store URL / path
  stock: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Product', ProductSchema);
