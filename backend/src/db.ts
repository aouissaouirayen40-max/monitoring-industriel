import { Pool } from "pg";

export const db = new Pool({
  host:     "localhost",
  port:     5432,
  database: "usine_monitoring",
  user:     "postgres",
    password: process.env.DB_PASSWORD,  // ← ton vrai mot de passe pgAdmin
});

db.connect()
  .then(() => console.log("✅ PostgreSQL connecté !"))
  .catch((err) => console.error("❌ Erreur :", err));