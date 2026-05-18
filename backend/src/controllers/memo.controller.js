// src/controllers/memo.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

const toArray = (val) => (Array.isArray(val) ? val : val ? [val] : []);

exports.getMemos = async (req, res) => {
  const { customerId } = req.user;
  try {
    const bodyXml = `<urn:ZSD_FM_CUST_MEMO2101><I_KUNNR>${customerId}</I_KUNNR></urn:ZSD_FM_CUST_MEMO2101>`;
    const envelope = buildEnvelope('ZSD_FM_CUST_MEMO2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.memo, 'ZSD_FM_CUST_MEMO2101', envelope);
    const body = extractBody(parsed);
    const response = body?.ZSD_FM_CUST_MEMO2101Response || {};
    const rawItems = response?.IT_MEMO?.item || response?.ET_MEMO?.item || response?.ET_DATA?.item || [];
    const memos = toArray(rawItems).map((item, idx) => ({
      id:        item?.ID        || String(idx + 1),
      memoNo:    item?.VBELN    || item?.BELNR    || item?.MEMO_NO   || '',
      date:      item?.FKDAT    || item?.BLDAT    || item?.MEMO_DATE || '',
      subject:   item?.SGTXT   || item?.SUBJECT   || '',
      content:   item?.TEXT    || item?.CONTENT   || '',
      type:      item?.FKART   || item?.BLART   || item?.MEMO_TYPE || '',
      amount:    parseFloat(item?.NETWR || item?.WRBTR || item?.AMOUNT || 0),
      currency:  item?.WAERS   || 'USD',
      reference: item?.XBLNR   || item?.REF_NO   || '',
    }));
    return respond(res, 'success', 'Memos fetched', { memos, total: memos.length });
  } catch (err) {
    console.error('[Memo] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};
