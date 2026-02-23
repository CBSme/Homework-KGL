const mongoose = require('mongoose');

const salesSchema = new mongoose.Schema({
  produceName: { type: String, required: true },
  produceType: { type: String, required: true }, // Added for Report Aggregation
  tonnageSold: { type: Number, required: true, min: 1 },
  amountPaid: { type: Number, required: true, min: 10000 },
  buyerName: { type: String, required: true },
  salesAgentName: { type: String, required: true },
  branch: { type: String, required: true },
  dateTime: { type: Date, required: true }, // Matches the datetime-local input
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Sales', salesSchema);
