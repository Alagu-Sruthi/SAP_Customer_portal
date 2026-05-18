// src/config/env.js
require('dotenv').config();

module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '8h',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:4200',

  SAP_USER: process.env.SAP_USER,
  SAP_PASS: process.env.SAP_PASS,

  SOAP_URLS: {
    login:        process.env.SOAP_LOGIN_URL,
    profile:      process.env.SOAP_PROFILE_URL,
    salesOrder:   process.env.SOAP_SALESORDER_URL,
    overallSales: process.env.SOAP_OVERALLSALES_URL,
    aging:        process.env.SOAP_AGING_URL,
    memo:         process.env.SOAP_MEMO_URL,
    invoice:      process.env.SOAP_INVOICE_URL,
    form:         process.env.SOAP_FORM_URL,
    delivery:     process.env.SOAP_DELIVERY_URL,
    inquiry:      process.env.SOAP_INQUIRY_URL,
  },
};
