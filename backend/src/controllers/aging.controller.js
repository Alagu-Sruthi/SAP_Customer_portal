// src/controllers/aging.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

const toArray = (val) => (Array.isArray(val) ? val : val ? [val] : []);

exports.getAging = async (req, res) => {
  const { customerId } = req.user;

  try {
    const bodyXml = `
      <urn:ZSD_FM_CUST_AGING2101>
        <I_KUNNR>${customerId}</I_KUNNR>
      </urn:ZSD_FM_CUST_AGING2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_AGING2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.aging, 'ZSD_FM_CUST_AGING2101', envelope);
    const body = extractBody(parsed);

    const response = body?.ZSD_FM_CUST_AGING2101Response || body?.['ZSD_FM_CUST_AGING2101.Response'] || {};

    const rawItems = response?.IT_AGING?.item || response?.ET_AGING?.item || response?.ET_DATA?.item || [];
    const items = toArray(rawItems).map((item) => {
      let daysOverdue = parseInt(item?.DAYS_OVERDUE || item?.DAYS || 0);
      let dueDate = item?.FAEDT || item?.DUE_DATE || '';
      if (!daysOverdue && dueDate) {
         const diff = new Date().getTime() - new Date(dueDate).getTime();
         daysOverdue = Math.floor(diff / (1000 * 3600 * 24));
      }

      return {
        documentNo:  item?.BELNR || item?.DOC_NO    || '',
        documentDate:item?.BLDAT || item?.DOC_DATE  || '',
        dueDate:     dueDate,
        amount:      parseFloat(item?.WRBTR || item?.AMOUNT || 0),
        currency:    item?.WAERS || item?.CURRENCY  || 'USD',
        daysOverdue: daysOverdue,
        docType:     item?.BLART || item?.DOC_TYPE  || '',
      };
    });

    let current = 0, days30 = 0, days60 = 0, days90 = 0, totalDue = 0;
    items.forEach(item => {
      totalDue += item.amount;
      if (item.daysOverdue <= 0) current += item.amount;
      else if (item.daysOverdue <= 30) days30 += item.amount;
      else if (item.daysOverdue <= 60) days60 += item.amount;
      else days90 += item.amount;
    });

    // Aging buckets (0-30, 31-60, 61-90, 90+)
    const summary = {
      current:     current || parseFloat(response?.EV_CURRENT  || response?.EV_0_30  || 0),
      days30:      days30 || parseFloat(response?.EV_30_DAYS  || response?.EV_31_60 || 0),
      days60:      days60 || parseFloat(response?.EV_60_DAYS  || response?.EV_61_90 || 0),
      days90:      days90 || parseFloat(response?.EV_90_DAYS  || response?.EV_GT_90 || 0),
      totalDue:    totalDue || parseFloat(response?.EV_TOTAL_DUE || response?.EV_TOTAL || 0),
      currency:    response?.EV_CURRENCY || 'USD',
      asOfDate:    response?.EV_KEY_DATE || response?.EV_DATE || new Date().toISOString().split('T')[0],
    };

    return respond(res, 'success', 'Aging data fetched', { summary, items, total: items.length });
  } catch (err) {
    console.error('[Aging] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};
