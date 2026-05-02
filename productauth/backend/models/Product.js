const mongoose = require('mongoose');

const ProductSchema = mongoose.Schema({
  productId: {
    type: String,
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: false,
  },
  price: {
    type: Number,
    required: false,
  },
  category: {
    type: String,
    required: false,
  },
  certification: {
    type: String,
    required: false,
  },
  ipfsHash: {
    type: String,
    required: false,
  },
  fileHash: {
    type: String,
    required: true,
  },
  registrationLocation: {
    type: String,
    required: false,
  },
  manufacturerAddress: {
    type: String,
    required: true,
  },
  txHash: {
    type: String,
    required: true,
  },
}, {
  timestamps: true // Adds createdAt and updatedAt fields
});

module.exports = mongoose.model('Product', ProductSchema);
