const { cleanEnv, str, port, url } = require("envalid");

const securityConfig = require("../config/security");
const env = cleanEnv(process.env, {
  NODE_ENV: str({ choices: ["development", "production", "test"], default: "development" }),
  PORT: port({ default: 5000 }),
  FRONTEND_URL: url({ default: "http://localhost:5173" }),
  DATABASE_URL: str(),
  // 🔒 NO usar defaults para secrets en producción — deben estar en .env
  JWT_SECRET: str(),
  JWT_REFRESH_SECRET: str(),
});

module.exports = { env, securityConfig };
