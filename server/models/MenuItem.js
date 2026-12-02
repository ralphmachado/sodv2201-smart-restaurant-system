const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: {
      type: String,
      enum: ['starters', 'mains', 'desserts', 'beverages'],
      required: true
    },
    description: { type: String, required: true },
    ingredients: [{ type: String }],
    price: { type: Number, required: true },
    dietary: [{ type: String }],
    isSpecial: { type: Boolean, default: false },
    available: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('MenuItem', menuItemSchema);