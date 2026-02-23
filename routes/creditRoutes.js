const express = require('express');
const router = express.Router();
const CreditSales = require('../models/CreditSales');
const Stock = require('../models/Stock');
const auth = require('../middleware/auth');

router.post('/add', auth, async (req, res) => {
  try {
    // 1. ROLE CHECK: Only Sales Agents record credit
    if (req.user.role !== 'Sales Agent') {
      return res
        .status(403)
        .json({
          error: 'Access Denied: Only Sales Agents can record credit sales.',
        });
    }

    const { produceName, tonnage, branch, nin, dueDate, dispatchDate } =
      req.body;

    // 2. NIN VALIDATION (Requirement: 14 characters)
    if (!nin || nin.length !== 14) {
      return res
        .status(400)
        .json({ error: 'NIN must be exactly 14 characters.' });
    }

    // 3. DATE VALIDATION
    if (new Date(dueDate) <= new Date(dispatchDate)) {
      return res
        .status(400)
        .json({ error: 'Due Date must be after the Dispatch Date.' });
    }

    // 4. STOCK VALIDATION
    const stock = await Stock.findOne({ produceName, branch });
    if (!stock || stock.currentTonnage < Number(tonnage)) {
      return res.status(400).json({
        error: `Insufficient stock for credit. Balance: ${stock ? stock.currentTonnage : 0}kg`,
      });
    }

    // 5. RECORD CREDIT & ATOMIC UPDATE
    const newCreditSale = new CreditSales({
      ...req.body,
      salesAgent: req.user.username, // Attach agent from token
    });
    await newCreditSale.save();

    await Stock.findOneAndUpdate(
      { produceName, branch },
      {
        $inc: { currentTonnage: -Number(tonnage) },
        $set: { lastUpdated: Date.now() },
      }
    );

    res
      .status(201)
      .json({ message: 'Credit sale recorded and stock updated!' });
  } catch (error) {
    res
      .status(400)
      .json({ error: 'Credit recording failed: ' + error.message });
  }
});

module.exports = router;
