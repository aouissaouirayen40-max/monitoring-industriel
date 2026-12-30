import { Elysia, t } from "elysia";
import { db } from "../db";

export const alertesRoutes = new Elysia({ prefix: "/api/alertes" })

  .get("/", async () => {
    const result = await db.query(
      `SELECT a.*, m.nom as machine_nom, m.localisation
       FROM alertes a
       JOIN machines m ON a.machine_id = m.id
       ORDER BY a.created_at DESC`
    );
    return result.rows;
  })

  .get("/ouvertes", async () => {
    const result = await db.query(
      `SELECT a.*, m.nom as machine_nom, m.localisation
       FROM alertes a
       JOIN machines m ON a.machine_id = m.id
       WHERE a.statut = 'ouverte'
       ORDER BY a.created_at DESC`
    );
    return result.rows;
  })

  .post("/", async ({ body }) => {
    const { machine_id, score, type_panne } = body;

    const alerte = await db.query(
      `INSERT INTO alertes (machine_id, score, type_panne)
       VALUES ($1, $2, $3) RETURNING *`,
      [machine_id, score, type_panne]
    );

    await db.query(
      `UPDATE machines SET etat = 'critique' WHERE id = $1`,
      [machine_id]
    );

    await db.query(
      `INSERT INTO posts (user_id, alerte_id, message)
       VALUES (NULL, $1, $2)`,
      [alerte.rows[0].id, `🚨 ALERTE — Score IA : ${score} — Type : ${type_panne}`]
    );

    return { message: "Alerte créée ✅", alerte: alerte.rows[0] };
  }, {
    body: t.Object({
      machine_id: t.Number(),
      score:      t.Number(),
      type_panne: t.String()
    })
  })

  .put("/:id/statut", async ({ params, body }) => {
    const { statut } = body;

    const result = await db.query(
      `UPDATE alertes SET statut = $1 WHERE id = $2 RETURNING *`,
      [statut, params.id]
    );

    return { message: "Statut mis à jour ✅", alerte: result.rows[0] };
  }, {
    body: t.Object({
      statut: t.String()
    })
  });