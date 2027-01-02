require("net").setDefaultAutoSelectFamilyAttemptTimeout(5000);
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

pool.on("connect", () => {
    console.log("Connexion à PostgreSQL établie !");
});

pool.on("error", (err) => {
    console.error("Erreur PostgreSQL :", err.message);
});

module.exports = pool;