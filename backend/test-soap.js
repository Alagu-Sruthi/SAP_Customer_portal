const axios = require('axios');

const url = 'http://AZKTLDS5CP.kcloud.com:8000/sap/bc/srt/scs/sap/z_cust_login2101_ws?sap-client=100';
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:urn="urn:sap-com:document:sap:rfc:functions">
  <soapenv:Header/>
  <soapenv:Body>
    <urn:ZSD_FM_CUST_LOGIN2101>
      <I_KUNNR>0000000002</I_KUNNR>
      <I_PASSWORD>PASS123A</I_PASSWORD>
    </urn:ZSD_FM_CUST_LOGIN2101>
  </soapenv:Body>
</soapenv:Envelope>`;

axios.post(url, xml, {
  headers: {
    'Content-Type': 'text/xml;charset=UTF-8',
    // Try without SOAPAction, or empty
    'SOAPAction': '""'
  }
}).then(r => console.log('SUCCESS:', r.data)).catch(e => console.log('ERROR STATUS:', e.response?.status, '\nDATA:', e.response?.data));
