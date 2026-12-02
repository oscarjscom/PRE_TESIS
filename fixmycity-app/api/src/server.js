import { app } from "./app.js";
import { env } from "./config/env.js";
import { precargarVision } from "./services/vision.service.js";

app.listen(env.port, () => {
  console.log(`API escuchando en http://localhost:${env.port}`);
  void precargarVision(); // no bloquea: el modelo se carga en segundo plano
});
