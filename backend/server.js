
const app = require('./src/app');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`OfferTrust Backend running at http://localhost:${PORT}`);
});
