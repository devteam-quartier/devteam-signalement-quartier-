
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

pool.on("connect", () => {
  console.log("Connexion à Neon PostgreSQL établie.");
});

pool.on("error", (error) => {
  console.error("Erreur PostgreSQL :", error.message);
});

module.exports = pool;
