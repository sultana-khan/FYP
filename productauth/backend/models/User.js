// backend/models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  role: { type: String, enum: ['Admin', 'Manufacturer', 'Supplier', 'Retailer', 'Consumer'] },
  status: { type: String, default: 'Active' }
});

module.exports = mongoose.model('User', userSchema);
