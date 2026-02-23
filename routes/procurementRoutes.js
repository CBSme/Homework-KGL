const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Procurement = require('../models/Procurement');
const Stock = require('../models/Stock');

// POST: Add procurement
// Requirements satisfied: Role-based access, automatic stock increase
router.post('/add', auth, async (req, res) => {
  try {
    // 1. BUSINESS RULE: Check if the user is a Manager
    // This satisfies: "Sales agents cannot record produce procurement"
    if (req.user.role !== 'Manager') {
      return res.status(403).json({
        error: 'Access Denied: Only Managers can record procurement.',
      });
    }

    // 2. Data Validation (from Proposal)
    const { tonnage, cost, produceName, branch } = req.body;
    if (!tonnage || tonnage < 100) {
      return res.status(400).json({ error: 'Tonnage must be at least 100kg' });
    }

    // 3. Save the procurement record
    const newProcurement = new Procurement({
      ...req.body,
      recordedBy: req.user.username, // Tracking who did the entry
    });
    await newProcurement.save();

    // 4. Automatically update or create Stock entry
    // Requirement: "Procurement automatically increases branch stock levels"
    await Stock.findOneAndUpdate(
      { produceName: produceName, branch: branch },
      {
        $inc: { currentTonnage: Number(tonnage) },
        $set: { lastUpdated: Date.now() },
      },
      { upsert: true, new: true }
    );

    res
      .status(201)
      .json({
        message: 'Procurement recorded successfully and stock updated!',
      });
  } catch (error) {
    res.status(400).json({ error: 'Procurement failed: ' + error.message });
  }
});

module.exports = router;
