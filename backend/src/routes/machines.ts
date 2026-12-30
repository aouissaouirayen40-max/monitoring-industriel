import { Elysia, t } from "elysia";
import { db } from "../db";

export const machinesRoutes = new Elysia({ prefix: "/api/machines" })

  .get("/", async () => {
    const result = await db.query(
      "SELECT * FROM machines ORDER BY id"
    );
    return result.rows;
  })

  .get("/:id", async ({ params }) => {
    const result = await db.query(
      "SELECT * FROM machines WHERE id = $1",
      [params.id]
    );
    return result.rows[0];
  })

  .post("/", async ({ body }) => {
    const { nom, localisation, type } = body;
    const result = await db.query(
      `INSERT INTO machines (nom, localisation, type)
       VALUES ($1, $2, $3) RETURNING *`,
      [nom, localisation, type]
    );
    return { message: "Machine créée ✅", machine: result.rows[0] };
  }, {
    body: t.Object({
      nom:          t.String(),
      localisation: t.String(),
      type:         t.String()
    })
  })

  .put("/:id/etat", async ({ params, body }) => {
    const { etat } = body;
    const result = await db.query(
      `UPDATE machines SET etat = $1 WHERE id = $2 RETURNING *`,
      [etat, params.id]
    );
    return { message: "État mis à jour ✅", machine: result.rows[0] };
  }, {
    body: t.Object({
      etat: t.String()
    })
  });