// src/controllers/inquiry.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

const toArray = (val) => (Array.isArray(val) ? val : val ? [val] : []);

exports.getInquiries = async (req, res) => {
  const { customerId } = req.user;

  try {
    const bodyXml = `
      <urn:ZSD_FM_CUST_INQUIRY2101>
        <I_KUNNR>${customerId}</I_KUNNR>
      </urn:ZSD_FM_CUST_INQUIRY2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_INQUIRY2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.inquiry, 'ZSD_FM_CUST_INQUIRY2101', envelope);
    const body = extractBody(parsed);

    const response = body?.ZSD_FM_CUST_INQUIRY2101Response || body?.['ZSD_FM_CUST_INQUIRY2101.Response'] || {};
    const rawItems = response?.IT_INQUIRY?.item || response?.ET_INQUIRY?.item || response?.ET_DATA?.item || [];

    const inquiries = toArray(rawItems).map((item) => ({
      inquiryNo:    item?.VBELN || item?.INQ_NO      || '',
      inquiryDate:  item?.ERDAT || item?.AUDAT || item?.INQ_DATE    || '',
      validFrom:    item?.GUEBG || item?.VALID_FROM  || '',
      validTo:      item?.GUEEN || item?.VALID_TO    || '',
      customer:     item?.KUNNR || item?.CUST_ID     || customerId,
      netValue:     parseFloat(item?.NETWR || item?.NET_VALUE || 0),
      currency:     item?.WAERK || item?.CURRENCY    || 'USD',
      status:       item?.AUART || item?.STATUS || item?.GBSTA      || '',
      description:  item?.VGBEZ || item?.DESCRIPTION || '',
      material:     item?.MATNR || item?.MATERIAL    || '',
      quantity:     parseFloat(item?.KWMENG || item?.QTY || 0),
    }));

    return respond(res, 'success', 'Inquiries fetched', { inquiries, total: inquiries.length });
  } catch (err) {
    console.error('[Inquiry] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};
