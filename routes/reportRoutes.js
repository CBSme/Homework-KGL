const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Stock = require('../models/Stock');
const Sales = require('../models/Sales');
const CreditSales = require('../models/CreditSales');

router.get('/aggregated', auth, async (req, res) => {
  try {
    // 1. Role Authorization
    if (req.user.role !== 'Director') {
      return res.status(403).json({ error: 'Access denied. Directors only.' });
    }

    // 2. Fetch all data in parallel for better performance
    const [stockReport, salesReport, creditReport] = await Promise.all([
      Stock.find(),
      Sales.find(),
      CreditSales.find(),
    ]);

    // 3. Calculate Totals (Handling potential empty arrays)
    const totalCash = salesReport.reduce(
      (acc, curr) => acc + (curr.amountPaid || 0),
      0
    );
    const totalCredit = creditReport.reduce(
      (acc, curr) => acc + (curr.amountDue || 0),
      0
    );

    // 4. Return Structured Data for the Dashboard Table
    res.json({
      stock: stockReport,
      summary: {
        totalCash,
        totalCredit,
        totalTransactions: salesReport.length + creditReport.length,
        cashCount: salesReport.length,
        creditCount: creditReport.length,
      },
    });
  } catch (error) {
    console.error('Report Generation Error:', error);
    res
      .status(500)
      .json({ error: 'Failed to generate report: ' + error.message });
  }
});

module.exports = router;
