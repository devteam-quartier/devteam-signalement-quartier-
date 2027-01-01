// Usage : node scripts/definirRole.js email@exemple.dz MODERATEUR
require("dotenv").config();
const pool = require("../src/config/db");

async function main() {
  const [email, role = "MODERATEUR"] = process.argv.slice(2);
  if (!email) throw new Error("Indiquez l'adresse e-mail du compte.");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rowCount } = await client.query(
      `UPDATE utilisateur SET id_role = r.id_role FROM role r
        WHERE r.nom_role = $2 AND LOWER(email) = LOWER($1)`,
      [email, role]
    );
    if (!rowCount) throw new Error("Compte ou rôle introuvable.");
    if (role === "MODERATEUR") {
      // Un seul modérateur : les autres redeviennent citoyens
      const autres = await client.query(
        `UPDATE utilisateur u SET id_role = c.id_role FROM role c, role m
          WHERE c.nom_role = 'CITOYEN' AND m.nom_role = 'MODERATEUR'
            AND u.id_role = m.id_role AND LOWER(u.email) <> LOWER($1)
          RETURNING u.email`,
        [email]
      );
      autres.rows.forEach((a) => console.log(`${a.email} redevient CITOYEN.`));
    }
    await client.query("COMMIT");
    console.log(`${email} est maintenant ${role}.`);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

main()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
