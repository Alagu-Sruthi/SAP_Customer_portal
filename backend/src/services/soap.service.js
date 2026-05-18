// src/services/soap.service.js
const axios = require('axios');
const { parseXml } = require('./xml.parser');
const { SAP_USER, SAP_PASS } = require('../config/env');

/**
 * Build a SOAP 1.1 XML envelope
 * @param {string} operation  - SOAP operation name
 * @param {string} bodyXml    - Inner XML body string
 * @param {Object} auth       - Optional {username, password} for SOAP header
 * @returns {string} Full SOAP XML envelope
 */
function buildEnvelope(operation, bodyXml, auth = null) {
  const securityHeader = auth
    ? `
    <soapenv:Header>
      <wsse:Security xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
        <wsse:UsernameToken>
          <wsse:Username>${auth.username}</wsse:Username>
          <wsse:Password Type="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-username-token-profile-1.0#PasswordText">${auth.password}</wsse:Password>
        </wsse:UsernameToken>
      </wsse:Security>
    </soapenv:Header>`
    : '<soapenv:Header/>';

  return `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope
  xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
  xmlns:urn="urn:sap-com:document:sap:rfc:functions">
  ${securityHeader}
  <soapenv:Body>
    ${bodyXml}
  </soapenv:Body>
</soapenv:Envelope>`;
}

/**
 * Call a SOAP endpoint
 * @param {string} url        - SOAP endpoint URL
 * @param {string} action     - SOAPAction header value
 * @param {string} envelope   - Full SOAP XML envelope string
 * @returns {Promise<Object>} Parsed JSON from XML response
 */
async function callSoap(url, action, envelope) {
  try {
    const axiosOptions = {
      headers: {
        'Content-Type': 'text/xml;charset=UTF-8',
        'SOAPAction': action,
      },
      timeout: 30000,
    };

    if (SAP_USER && SAP_PASS) {
      axiosOptions.auth = {
        username: SAP_USER,
        password: SAP_PASS
      };
    }

    const response = await axios.post(url, envelope, axiosOptions);
    return await parseXml(response.data);
  } catch (error) {
    if (error.response) {
      // SOAP Fault came back with HTTP 500
      const faultData = await parseXml(error.response.data).catch(() => null);
      const faultString = extractSoapFault(faultData);
      throw new Error(faultString || `SOAP Error: ${error.response.status}`);
    }
    throw new Error(`Network Error: ${error.message}`);
  }
}

/**
 * Extract fault message from parsed SOAP Fault
 */
function extractSoapFault(parsed) {
  try {
    const body =
      parsed?.['soapenv:Envelope']?.['soapenv:Body'] ||
      parsed?.['SOAP-ENV:Envelope']?.['SOAP-ENV:Body'] ||
      parsed?.Envelope?.Body;

    const fault = body?.['soapenv:Fault'] || body?.['SOAP-ENV:Fault'] || body?.Fault;
    return fault?.faultstring || fault?.['faultstring'] || 'Unknown SOAP Fault';
  } catch {
    return 'Unknown SOAP Fault';
  }
}

module.exports = { buildEnvelope, callSoap };
