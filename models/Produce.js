const mongoose = require('mongoose');

const produceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    enum: ['Beans', 'Grain Maize', 'Cow Peas', 'G-nuts', 'Soybeans'],
  },
  type: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Produce', produceSchema);
