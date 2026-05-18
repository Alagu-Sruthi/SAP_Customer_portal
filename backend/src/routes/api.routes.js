// src/routes/api.routes.js
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');

const profileCtrl      = require('../controllers/profile.controller');
const salesOrderCtrl   = require('../controllers/salesorder.controller');
const overallSalesCtrl = require('../controllers/overallsales.controller');
const agingCtrl        = require('../controllers/aging.controller');
const invoiceCtrl      = require('../controllers/invoice.controller');
const deliveryCtrl     = require('../controllers/delivery.controller');
const inquiryCtrl      = require('../controllers/inquiry.controller');
const memoCtrl         = require('../controllers/memo.controller');
const formCtrl         = require('../controllers/form.controller');

// All routes below require a valid JWT
router.use(authMiddleware);

router.get('/profile',       profileCtrl.getProfile);
router.get('/sales-orders',  salesOrderCtrl.getSalesOrders);
router.get('/overall-sales', overallSalesCtrl.getOverallSales);
router.get('/aging',         agingCtrl.getAging);
router.get('/invoices',      invoiceCtrl.getInvoices);
router.get('/deliveries',    deliveryCtrl.getDeliveries);
router.get('/inquiries',     inquiryCtrl.getInquiries);
router.get('/memos',         memoCtrl.getMemos);
router.get('/forms',         formCtrl.getForms);

module.exports = router;
