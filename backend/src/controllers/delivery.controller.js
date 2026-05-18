// src/controllers/delivery.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

const toArray = (val) => (Array.isArray(val) ? val : val ? [val] : []);

exports.getDeliveries = async (req, res) => {
  const { customerId } = req.user;

  try {
    const bodyXml = `
      <urn:ZSD_FM_CUST_DELIVERY2101>
        <I_KUNNR>${customerId}</I_KUNNR>
      </urn:ZSD_FM_CUST_DELIVERY2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_DELIVERY2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.delivery, 'ZSD_FM_CUST_DELIVERY2101', envelope);
    const body = extractBody(parsed);

    const response = body?.ZSD_FM_CUST_DELIVERY2101Response || body?.['ZSD_FM_CUST_DELIVERY2101.Response'] || {};
    const rawItems = response?.IT_DELIVERY?.item || response?.ET_DELIVERY?.item || response?.ET_DATA?.item || [];

    const deliveries = toArray(rawItems).map((item) => ({
      deliveryNo:    item?.VBELN || item?.DEL_NO      || '',
      deliveryDate:  item?.WADAT_IST || item?.ERDAT || item?.LFDAT || item?.DEL_DATE || '',
      salesOrder:    item?.AUBEL || item?.SO_NO        || '',
      material:      item?.MATNR || item?.MATERIAL    || '',
      quantity:      parseFloat(item?.LFIMG || item?.QTY || 0),
      unit:          item?.VRKME || item?.UOM          || '',
      plant:         item?.WERKS || item?.PLANT        || '',
      shippingPoint: item?.VSTEL || item?.SHIP_POINT   || '',
      carrier:       item?.TDLNR || item?.CARRIER      || '',
      trackingNo:    item?.TRAID || item?.TRACKING_NO  || '',
      status:        mapDeliveryStatus(item?.WBSTK || item?.LFART || item?.STATUS || ''),
      statusCode:    item?.WBSTK || item?.LFART || item?.STATUS       || '',
    }));

    return respond(res, 'success', 'Deliveries fetched', { deliveries, total: deliveries.length });
  } catch (err) {
    console.error('[Delivery] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};

function mapDeliveryStatus(code) {
  const map = {
    'A': 'Not Started',
    'B': 'Partially Processed',
    'C': 'Fully Processed',
    '': 'Pending',
  };
  return map[code] || code || 'Unknown';
}
