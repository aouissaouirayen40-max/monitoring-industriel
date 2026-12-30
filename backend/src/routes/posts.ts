import { Elysia, t } from "elysia";
import { db } from "../db";

export const postsRoutes = new Elysia({ prefix: "/api/posts" })

  .get("/", async () => {
    const result = await db.query(
      `SELECT p.*, u.nom as auteur_nom, u.role as auteur_role
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       ORDER BY p.created_at DESC`
    );
    return result.rows;
  })

  .get("/:id", async ({ params }) => {
    const post = await db.query(
      `SELECT p.*, u.nom as auteur_nom
       FROM posts p
       LEFT JOIN users u ON p.user_id = u.id
       WHERE p.id = $1`,
      [params.id]
    );

    const commentaires = await db.query(
      `SELECT c.*, u.nom as auteur_nom
       FROM commentaires c
       JOIN users u ON c.user_id = u.id
       WHERE c.post_id = $1
       ORDER BY c.created_at ASC`,
      [params.id]
    );

    return {
      post: post.rows[0],
      commentaires: commentaires.rows
    };
  })

  .post("/", async ({ body }) => {
    const { user_id, alerte_id, message } = body;

    const result = await db.query(
      `INSERT INTO posts (user_id, alerte_id, message)
       VALUES ($1, $2, $3) RETURNING *`,
      [user_id, alerte_id, message]
    );

    return { message: "Post créé ✅", post: result.rows[0] };
  }, {
    body: t.Object({
      user_id:   t.Number(),
      alerte_id: t.Optional(t.Number()),
      message:   t.String()
    })
  })

  .post("/:id/commentaires", async ({ params, body }) => {
    const { user_id, message } = body;

    const result = await db.query(
      `INSERT INTO commentaires (post_id, user_id, message)
       VALUES ($1, $2, $3) RETURNING *`,
      [params.id, user_id, message]
    );

    return { message: "Commentaire ajouté ✅", commentaire: result.rows[0] };
  }, {
    body: t.Object({
      user_id: t.Number(),
      message: t.String()
    })
  });