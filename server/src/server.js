// Local development entry point: `npm run server`
// (On Vercel the app is loaded from /api/index.js instead.)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.APP_PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`server is on: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('DB connection trouble: ' + err.message);
    process.exit(1);
  });
