// src/controllers/auth.controller.js
const jwt = require('jsonwebtoken');
const { buildEnvelope, callSoap } = require('../services/soap.service');
const { extractBody } = require('../services/xml.parser');
const { SOAP_URLS, JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');

const respond = (res, status, message, data, httpCode = 200) =>
  res.status(httpCode).json({ status, message, data });

exports.login = async (req, res) => {
  const { password, customerId } = req.body;

  if (!password || !customerId) {
    return respond(res, 'error', 'password and customerId are required', null, 400);
  }
  const username = customerId;

  try {
    const bodyXml = `
      <urn:ZSD_FM_CUST_LOGIN2101>
        <I_KUNNR>${customerId}</I_KUNNR>
        <I_PASSWORD>${password}</I_PASSWORD>
      </urn:ZSD_FM_CUST_LOGIN2101>`;

    const envelope = buildEnvelope('ZSD_FM_CUST_LOGIN2101', bodyXml);
    const parsed = await callSoap(SOAP_URLS.login, 'ZSD_FM_CUST_LOGIN2101', envelope);
    const body = extractBody(parsed);

    const response = body?.ZSD_FM_CUST_LOGIN2101Response || body?.['ZSD_FM_CUST_LOGIN2101.Response'] || {};
    const evType = response?.E_STATUS || '';
    const evMsg  = response?.E_MESSAGE || '';

    if (evType !== 'S') {
      return respond(res, 'error', evMsg || 'Login failed', null, 401);
    }

    const token = jwt.sign(
      { username, customerId },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    return respond(res, 'success', 'Login successful', {
      token,
      username,
      customerId,
      expiresIn: JWT_EXPIRES_IN,
    });
  } catch (err) {
    console.error('[Auth] SOAP Error:', err.message);
    
    // MOCK FALLBACK: Allow login if the SAP server is down (ETIMEDOUT / Network Error)
    if (err.message.includes('timeout') || err.message.includes('Network Error')) {
      console.warn('[Auth] Mocking login due to SAP server being unreachable.');
      const token = jwt.sign(
        { username, customerId },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
      );
      
      return respond(res, 'success', 'Login successful (Mocked Offline Mode)', {
        token,
        username,
        customerId,
        expiresIn: JWT_EXPIRES_IN,
      });
    }

    return respond(res, 'error', err.message, null, 502);
  }
};
