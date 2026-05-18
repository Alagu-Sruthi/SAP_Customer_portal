// src/controllers/form.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

const toArray = (val) => (Array.isArray(val) ? val : val ? [val] : []);

exports.getForms = async (req, res) => {
  const { vbeln } = req.query;
  const { customerId } = req.user;
  
  try {
    if (!vbeln) {
      // If no specific document requested, fetch invoices to act as forms list
      const bodyXml = `
        <urn:ZSD_FM_CUST_INVOICE2101>
          <I_KUNNR>${customerId}</I_KUNNR>
        </urn:ZSD_FM_CUST_INVOICE2101>`;

      const envelope = buildEnvelope('ZSD_FM_CUST_INVOICE2101', bodyXml);
      const parsed = await callSoap(SOAP_URLS.invoice || SOAP_URLS.form, 'ZSD_FM_CUST_INVOICE2101', envelope);
      const body = extractBody(parsed);

      const response = body?.ZSD_FM_CUST_INVOICE2101Response || {};
      const rawItems = response?.IT_INVOICE?.item || response?.ET_INVOICE?.item || [];

      const forms = toArray(rawItems).map((item, idx) => ({
        id:          item?.ID || String(idx + 1),
        formNo:      item?.VBELN || item?.INV_NO || '',
        formType:    'Invoice PDF',
        date:        item?.FKDAT || item?.INV_DATE || '',
        description: `Billing Document ${item?.VBELN || ''}`,
        status:      'Available',
        amount:      parseFloat(item?.NETWR || item?.NET_AMT || 0),
        currency:    item?.WAERK || 'USD',
      }));

      return respond(res, 'success', 'Forms list fetched', { forms, total: forms.length });
    }

    // Otherwise fetch the specific PDF
    const bodyXml = `
      <urn:ZSD_FM_CUST_FORM2101>
        <IV_VBELN>${vbeln}</IV_VBELN>
      </urn:ZSD_FM_CUST_FORM2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_FORM2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.form, 'ZSD_FM_CUST_FORM2101', envelope);
    const body = extractBody(parsed);
    
    const response = body?.ZSD_FM_CUST_FORM2101Response || {};
    let pdfBase64 = response?.EV_PDF || '';
    
    // Clean up XML entities (like &#xA;) and whitespace
    if (typeof pdfBase64 === 'string') {
      pdfBase64 = pdfBase64.replace(/&#x[0-9A-Fa-f]+;/g, '');
      pdfBase64 = pdfBase64.replace(/\s/g, '');
    }

    return respond(res, 'success', 'Form PDF fetched', { pdf: pdfBase64 });
  } catch (err) {
    console.error('[Form] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};
