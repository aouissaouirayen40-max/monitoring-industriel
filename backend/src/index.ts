import { Elysia } from "elysia";
import { swagger } from "@elysiajs/swagger";
import { cors } from "@elysiajs/cors";
import "./db";
import { authRoutes } from "./routes/auth";
import { machinesRoutes } from "./routes/machines";
import { mesuresRoutes } from "./routes/mesures";
import { alertesRoutes } from "./routes/alertes";
import { postsRoutes } from "./routes/posts";
import { iaRoutes } from "./routes/ia";

const app = new Elysia()
  .use(cors())
  .use(swagger({
    documentation: {
      info: {
        title: "Monitoring Industriel API",
        version: "1.0.0"
      }
    }
  }))
  .use(authRoutes)
  .use(machinesRoutes)
  .use(mesuresRoutes)
  .use(alertesRoutes)
  .use(postsRoutes)
  .use(iaRoutes)
  .get("/", () => "🏭 Serveur Monitoring Industriel — OK")
  .listen(3000);

console.log("🚀 Serveur lancé sur http://localhost:3000");
console.log("📖 Documentation API : http://localhost:3000/swagger");