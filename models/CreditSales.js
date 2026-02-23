const mongoose = require('mongoose');

const creditSalesSchema = new mongoose.Schema({
  buyerName: { type: String, required: true },
  nin: { type: String, required: true, minlength: 14, maxlength: 14 },
  location: { type: String, required: true },
  contact: { type: String, required: true },
  amountDue: { type: Number, required: true, min: 5000 },
  salesAgentName: { type: String, required: true },
  produceName: { type: String, required: true },
  produceType: { type: String, required: true }, // Added for aggregation
  tonnage: { type: Number, required: true },
  branch: { type: String, required: true }, // Added to track which branch gave credit
  dueDate: { type: Date, required: true },
  dispatchDate: { type: Date, default: Date.now }, //  to match frontend "dispatchDate"
});

module.exports = mongoose.model('CreditSales', creditSalesSchema);
