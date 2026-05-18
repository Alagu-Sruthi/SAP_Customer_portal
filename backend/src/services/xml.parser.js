// src/services/xml.parser.js
const { XMLParser } = require('fast-xml-parser');

const parserOptions = {
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,           // strips namespace prefixes like ns0:, urn:
  parseTagValue: true,
  parseAttributeValue: true,
  trimValues: true,
  isArray: (name) => {
    // Force these tags to always be arrays for consistent access
    const arrayTags = ['item', 'ITEM', 'row', 'ROW', 'entry', 'ENTRY', 'record', 'RECORD'];
    return arrayTags.includes(name);
  },
};

const parser = new XMLParser(parserOptions);

/**
 * Parse XML string into a plain JS object
 * @param {string} xmlString
 * @returns {Promise<Object>}
 */
async function parseXml(xmlString) {
  try {
    const result = parser.parse(xmlString);
    return result;
  } catch (err) {
    throw new Error(`XML Parse Error: ${err.message}`);
  }
}

/**
 * Safely navigate nested object by dot-notation path
 * @param {Object} obj
 * @param {string} path - e.g. 'Envelope.Body.Response.ET_DATA'
 * @returns {*}
 */
function getPath(obj, path) {
  return path.split('.').reduce((acc, key) => {
    if (acc == null) return null;
    return acc[key] ?? null;
  }, obj);
}

/**
 * Extract the SOAP Body payload from a parsed envelope.
 * Handles various namespace prefix combos.
 */
function extractBody(parsed) {
  const env = parsed?.Envelope || parsed?.['soapenv:Envelope'] || parsed?.['SOAP-ENV:Envelope'];
  const body = env?.Body || env?.['soapenv:Body'] || env?.['SOAP-ENV:Body'];
  return body || null;
}

module.exports = { parseXml, getPath, extractBody };
