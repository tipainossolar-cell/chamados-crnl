require("dotenv").config();
const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

const sequelize = require("./src/config/database");
const authRoutes = require("./src/routes/auth");
const ticketRoutes = require("./src/routes/tickets");
const messageRoutes = require("./src/routes/messages");

const app = express();
const server = http.createServer(app);

// ============================
//   SOCKET.IO CONFIGURAÇÃO
// ============================
const io = new Server(server, {
  cors: {
    origin: "*", // depois podemos limitar para o domínio real
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  },
});

// Deixar disponível para rotas
app.set("io", io);

// Eventos do socket
io.on("connection", (socket) => {
  console.log("🔌 Novo cliente conectado:", socket.id);

  // entrar na sala
  socket.on("joinTicket", ({ ticketId }) => {
    if (!ticketId) return;
    const room = `ticket-${ticketId}`;
    socket.join(room);
    console.log(`👥 Socket ${socket.id} entrou na sala ${room}`);
  });

  // typing
  socket.on("typing", ({ ticketId, user }) => {
    io.to(`ticket-${ticketId}`).emit("typing", { user });
  });

  // stop typing
  socket.on("stopTyping", ({ ticketId }) => {
    io.to(`ticket-${ticketId}`).emit("stopTyping");
  });

  socket.on("disconnect", () => {
    console.log(" Cliente desconectado:", socket.id);
  });
});

// ============================
//   MIDDLEWARES HTTP
// ============================
app.use(cors());
app.use(express.json({ limit: "20mb" })); // <--- IMPORTANTE p/ imagens base64
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static("uploads"));

// ============================
//   ROTAS
// ============================
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/messages", messageRoutes);

// arquivos públicos (frontend)
app.use(express.static("public"));

// rota teste
app.get("/", (req, res) => {
  res.json({
    ok: true,
    mensagem: "API Helpdesk TI rodando com PostgreSQL + Socket.IO 🚀",
  });
});

// ============================
//   INICIAR SERVIDOR
// ============================
const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log(" Banco conectado com sucesso!");

    await sequelize.sync();
    console.log(" Tabelas sincronizadas!");

    server.listen(PORT, () => {
      console.log(` Servidor rodando na porta ${PORT}`);
    });
  } catch (err) {
    console.error(" ERRO AO CONECTAR AO BANCO:", err);
  }
}

start();