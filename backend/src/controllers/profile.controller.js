// src/controllers/profile.controller.js
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

exports.getProfile = async (req, res) => {
  const { customerId } = req.user;

  try {
    const bodyXml = `
      <urn:ZSD_FM_CUST_PROFILE2101>
        <I_KUNNR>${customerId}</I_KUNNR>
      </urn:ZSD_FM_CUST_PROFILE2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_PROFILE2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.profile, 'ZSD_FM_CUST_PROFILE2101', envelope);
    const body = extractBody(parsed);

    const response = body?.ZSD_FM_CUST_PROFILE2101Response || body?.['ZSD_FM_CUST_PROFILE2101.Response'] || {};
    const eProfile = response?.E_PROFILE || {};

    const profile = {
      customerId:   eProfile?.KUNNR || customerId,
      name:         eProfile?.NAME1 || '',
      email:        eProfile?.SMTP_ADDR || '',
      phone:        eProfile?.TELF1 || '',
      address:      eProfile?.STRAS || '',
      city:         eProfile?.ORT01 || '',
      country:      eProfile?.LAND1 || '',
      creditLimit:  eProfile?.CREDIT_LIMIT || 0,
      currency:     eProfile?.CURRENCY || 'USD',
      paymentTerms: eProfile?.ZTERM || '',
      salesRep:     eProfile?.SALES_REP || '',
      segment:      eProfile?.REGIO || '',
    };

    return respond(res, 'success', 'Profile fetched', profile);
  } catch (err) {
    console.error('[Profile] SOAP Error:', err.message);
    return respond(res, 'error', err.message, null, 502);
  }
};
