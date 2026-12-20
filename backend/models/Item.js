const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    enum: ['kg', 'g', 'litre', 'ml', 'pcs', 'pack']
  },
  minQuantity: {
    type: Number,
    default: 1
  },
  boughtOn: {
    type: Date
  },
  expiresOn: {
    type: Date
  }
}, {
  timestamps: true
});

// Custom validation: expiresOn must not be before boughtOn
itemSchema.pre('validate', function() {
  if (
    this.boughtOn &&
     this.expiresOn &&
      this.expiresOn < this.boughtOn) {
    this.invalidate('expiresOn', 
      'expiresOn must not be before boughtOn');
  }
});

module.exports = mongoose.model('Item', itemSchema);