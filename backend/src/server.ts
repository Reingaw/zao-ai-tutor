import app from "./app.js";
import { createServer } from "http";
import { initializeSocket } from "./socket.js";

const server = createServer(app);
initializeSocket(server);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT} com WebSockets ativos!`);
});
