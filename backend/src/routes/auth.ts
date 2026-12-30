import { Elysia, t } from "elysia";
import { db } from "../db";
import bcrypt from "bcryptjs";

export const authRoutes = new Elysia({ prefix: "/api/auth" })

  .post("/register", async ({ body }) => {
    const { nom, email, mot_de_passe, role } = body;

    // Hasher le mot de passe
    const hash = await bcrypt.hash(mot_de_passe, 10);

    const result = await db.query(
      `INSERT INTO users (nom, email, mot_de_passe, role)
       VALUES ($1, $2, $3, $4) RETURNING id, nom, email, role`,
      [nom, email, hash, role]
    );

    return { message: "Utilisateur créé ✅", user: result.rows[0] };
  }, {
    body: t.Object({
      nom:          t.String(),
      email:        t.String(),
      mot_de_passe: t.String(),
      role:         t.String()
    })
  })

  .post("/login", async ({ body }) => {
    const { email, mot_de_passe } = body;

    const result = await db.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );

    if (result.rows.length === 0) {
      return { message: "❌ Email ou mot de passe incorrect" };
    }

    const user = result.rows[0];

    // Vérifier le mot de passe hashé
    const valide = await bcrypt.compare(mot_de_passe, user.mot_de_passe);

    if (!valide) {
      return { message: "❌ Email ou mot de passe incorrect" };
    }

    return {
      message: "Connexion réussie ✅",
      user: { id: user.id, nom: user.nom, email: user.email, role: user.role }
    };
  }, {
    body: t.Object({
      email:        t.String(),
      mot_de_passe: t.String()
    })
  });