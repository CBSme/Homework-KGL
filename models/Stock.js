const mongoose = require('mongoose');

const stockSchema = new mongoose.Schema({
  produceName: { type: String, required: true },
  branch: { type: String, required: true },
  currentTonnage: { type: Number, default: 0 },
  lastUpdated: { type: Date, default: Date.now }
});

// We create a unique index to ensure one record per produce per branch
stockSchema.index({ produceName: 1, branch: 1 }, { unique: true });

module.exports = mongoose.model('Stock', stockSchema);