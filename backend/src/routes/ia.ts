import { Elysia, t } from "elysia";

export const iaRoutes = new Elysia({ prefix: "/api/ia" })

  .get("/status", async () => {
    try {
      const response = await fetch("http://localhost:8000/status");
      const data = await response.json();
      return { status: "✅ Service IA en ligne", data };
    } catch {
      return { status: "❌ Service IA hors ligne" };
    }
  })

  .post("/analyser", async ({ body }) => {
    const { machine_id, temperature, vitesse, couple, usure } = body;

    try {
      const response = await fetch("http://localhost:8000/analyser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ temperature, vitesse, couple, usure })
      });

      const resultat = await response.json() as {
             score: number;
             anomalie: boolean;
            type_panne: string;
      };

      return { machine_id, ...resultat };

    } catch {
      return { status: "❌ Service IA hors ligne" };
    }
  }, {
    body: t.Object({
      machine_id:  t.Number(),
      temperature: t.Number(),
      vitesse:     t.Number(),
      couple:      t.Number(),
      usure:       t.Number()
    })
  });