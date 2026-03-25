import 'dotenv/config';

const config = {
  PORT: process.env.PORT || 3000,
  MONGO_URI: process.env.MONGODB_CON_STRING || process.env.MONGO_URI,
};

export default config;
