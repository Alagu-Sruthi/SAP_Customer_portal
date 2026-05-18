// src/controllers/salesorder.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

const toArray = (val) => (Array.isArray(val) ? val : val ? [val] : []);

exports.getSalesOrders = async (req, res) => {
  const { customerId } = req.user;

  try {
    const bodyXml = `
      <urn:ZSD_FM_CUST_SALESORDER2101>
        <I_KUNNR>${customerId}</I_KUNNR>
      </urn:ZSD_FM_CUST_SALESORDER2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_SALESORDER2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.salesOrder, 'ZSD_FM_CUST_SALESORDER2101', envelope);
    const body = extractBody(parsed);

    const response = body?.ZSD_FM_CUST_SALESORDER2101Response || body?.['ZSD_FM_CUST_SALESORDER2101.Response'] || {};
    const rawItems = response?.IT_SALESORDER?.item || response?.ET_SALESORDER?.item || [];

    const orders = toArray(rawItems).map((item) => ({
      orderId:      item?.VBELN || item?.SALES_ORDER || '',
      orderDate:    item?.ERDAT || item?.AUDAT || item?.ORDER_DATE  || '',
      deliveryDate: item?.EDATU || item?.DEL_DATE    || '',
      customer:     item?.KUNNR || item?.CUST_ID     || customerId,
      netValue:     parseFloat(item?.NETWR || item?.NET_VALUE || 0),
      currency:     item?.WAERK || item?.CURRENCY    || 'USD',
      status:       item?.AUART || item?.STATUS || item?.GBSTA      || '',
      material:     item?.MATNR || item?.MATERIAL    || '',
      quantity:     parseFloat(item?.KWMENG || item?.QTY || 0),
      plant:        item?.WERKS || item?.PLANT       || '',
    }));

    return respond(res, 'success', 'Sales orders fetched', { orders, total: orders.length });
  } catch (err) {
    console.error('[SalesOrder] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};
