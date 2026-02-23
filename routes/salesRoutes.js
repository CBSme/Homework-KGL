const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Sales = require('../models/Sales');
const Stock = require('../models/Stock');

router.post('/add', auth, async (req, res) => {
  try {
    // 1. ROLE CHECK: Ensure only Sales Agents can record cash sales
    // Requirement: "Sales Agents record cash and credit sales"
    if (req.user.role !== 'Sales Agent') {
      return res.status(403).json({
        error: 'Access Denied: Only Sales Agents can process sales.',
      });
    }

    const { produceName, tonnageSold, branch, amountPaid } = req.body;

    // 2. STOCK VALIDATION: Find stock for this produce at this branch
    const stock = await Stock.findOne({ produceName, branch });

    // Requirement: "Sales can only happen if produce is available in stock"
    if (!stock || stock.currentTonnage < tonnageSold) {
      return res.status(400).json({
        error: `Insufficient stock. Available: ${stock ? stock.currentTonnage : 0}kg`,
      });
    }

    // 3. RECORD THE SALE
    const newSale = new Sales({
      ...req.body,
      salesAgent: req.user.username, // Audit trail: Track which agent sold it
      date: new Date(),
    });
    await newSale.save();

    // 4. ATOMIC STOCK REDUCTION
    // We use $inc with a negative value to ensure thread safety
    const updatedStock = await Stock.findOneAndUpdate(
      { produceName, branch },
      {
        $inc: { currentTonnage: -Number(tonnageSold) },
        $set: { lastUpdated: Date.now() },
      },
      { new: true }
    );

    // 5. OUT OF STOCK ALERT
    if (updatedStock.currentTonnage <= 0) {
      console.log(
        `⚠️ CRITICAL: ${produceName} at ${branch} is now OUT OF STOCK!`
      );
    }

    res.status(201).json({
      message: 'Sale recorded successfully! Stock updated.',
      remainingStock: updatedStock.currentTonnage,
    });
  } catch (error) {
    res.status(400).json({ error: 'Sales recording failed: ' + error.message });
  }
});

module.exports = router;
