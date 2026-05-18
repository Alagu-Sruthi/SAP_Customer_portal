// src/controllers/invoice.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

const toArray = (val) => (Array.isArray(val) ? val : val ? [val] : []);

exports.getInvoices = async (req, res) => {
  const { customerId } = req.user;

  try {
    const bodyXml = `
      <urn:ZSD_FM_CUST_INVOICE2101>
        <I_KUNNR>${customerId}</I_KUNNR>
      </urn:ZSD_FM_CUST_INVOICE2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_INVOICE2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.invoice, 'ZSD_FM_CUST_INVOICE2101', envelope);
    const body = extractBody(parsed);

    const response = body?.ZSD_FM_CUST_INVOICE2101Response || body?.['ZSD_FM_CUST_INVOICE2101.Response'] || {};
    const rawItems = response?.IT_INVOICE?.item || response?.ET_INVOICE?.item || response?.ET_DATA?.item || [];

    const invoices = toArray(rawItems).map((item) => ({
      invoiceNo:    item?.VBELN || item?.INV_NO     || '',
      invoiceDate:  item?.FKDAT || item?.INV_DATE   || '',
      dueDate:      item?.FAEDT || item?.DUE_DATE   || '',
      netAmount:    parseFloat(item?.NETWR || item?.NET_AMT || 0),
      taxAmount:    parseFloat(item?.MWSBT || item?.TAX_AMT || 0),
      grossAmount:  parseFloat(item?.FKWRT || item?.NETWR || item?.GROSS_AMT || 0),
      currency:     item?.WAERK || item?.CURRENCY   || 'USD',
      status:       item?.STATUS || item?.FKSTO || item?.FKART || 'Open',
      paymentRef:   item?.XBLNR || item?.PAY_REF    || '',
      salesOrder:   item?.AUBEL || item?.SO_NO       || '',
    }));

    return respond(res, 'success', 'Invoices fetched', { invoices, total: invoices.length });
  } catch (err) {
    console.error('[Invoice] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};
