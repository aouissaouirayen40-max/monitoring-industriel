import { Elysia, t } from "elysia";
import { db } from "../db";

export const mesuresRoutes = new Elysia({ prefix: "/api/mesures" })

  .get("/:machine_id", async ({ params }) => {
    const result = await db.query(
      `SELECT * FROM mesures
       WHERE machine_id = $1
       ORDER BY recorded_at DESC
       LIMIT 50`,
      [params.machine_id]
    );
    return result.rows;
  })

  .get("/:machine_id/derniere", async ({ params }) => {
    const result = await db.query(
      `SELECT * FROM mesures
       WHERE machine_id = $1
       ORDER BY recorded_at DESC
       LIMIT 1`,
      [params.machine_id]
    );
    return result.rows[0] || null;
  })

  .post("/", async ({ body }) => {
    const {
      machine_id,
      temperature,
      process_temperature,
      vitesse,
      couple,
      usure
    } = body;

    // Étape 1 — Sauvegarder la mesure dans PostgreSQL
    const mesure = await db.query(
      `INSERT INTO mesures (machine_id, temperature, vitesse, couple, usure)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [machine_id, temperature, vitesse, couple, usure]
    );

    // Étape 2 — Appeler l'IA Python
    let analyse = null;
    try {
      const iaResponse = await fetch("http://127.0.0.1:8000/analyser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          temperature,
          process_temperature,
          vitesse,
          couple,
          usure
        })
      });

      analyse = await iaResponse.json() as {
        score:      number;
        anomalie:   boolean;
        confirme:   boolean;
        type_panne: string;
        niveau:     string;
      };

      // Étape 3 — Si anomalie détectée
      if (analyse.anomalie && analyse.score > 0.5) {

        const alerte = await db.query(
          `INSERT INTO alertes (machine_id, score, type_panne, statut)
           VALUES ($1, $2, $3, 'ouverte') RETURNING *`,
          [machine_id, analyse.score, analyse.type_panne]
        );

        await db.query(
          `UPDATE machines SET etat = $1 WHERE id = $2`,
          [analyse.niveau, machine_id]
        );

        await db.query(
          `INSERT INTO posts (user_id, alerte_id, message)
           VALUES (NULL, $1, $2)`,
          [
            alerte.rows[0].id,
            `🚨 ALERTE ${analyse.niveau.toUpperCase()} — Score IA : ${analyse.score} | Type : ${analyse.type_panne} | Machine ID : ${machine_id}`
          ]
        );

      } else {
        await db.query(
          `UPDATE machines SET etat = 'normal' WHERE id = $1`,
          [machine_id]
        );
      }

    } catch (error) {
      console.error("❌ Service IA hors ligne :", error);
    }

    return {
      mesure:  mesure.rows[0],
      analyse: analyse ?? { status: "❌ Service IA hors ligne" }
    };

  }, {
    body: t.Object({
      machine_id:          t.Number(),
      temperature:         t.Number(),
      process_temperature: t.Number(),
      vitesse:             t.Number(),
      couple:              t.Number(),
      usure:               t.Number()
    })
  });