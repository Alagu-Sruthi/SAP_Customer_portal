// server.js
const app = require('./app');
const { PORT } = require('./src/config/env');

app.listen(PORT, () => {
  console.log(`\n🚀 Customer Portal Backend running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health\n`);
});
