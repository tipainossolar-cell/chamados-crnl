const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const upload = require("../config/multer");
const { Message, User, Ticket } = require("../models");

// ===============================
//  Histórico de mensagens
// ===============================
router.get("/:ticketId", auth, async (req, res) => {
  try {
    const { ticketId } = req.params;

    // PERMISSÃO
    if (req.user.tipo !== "admin") {
      const ticket = await Ticket.findByPk(ticketId);
      if (!ticket || ticket.usuario_id !== req.user.id) {
        return res.status(403).json({ erro: "Acesso negado" });
      }
    }

    const mensagens = await Message.findAll({
      where: { ticket_id: ticketId },
      include: [{
        model: User,
        as: "usuario",
        attributes: ["id", "nome", "setor", "tipo"]
      }],
      order: [["createdAt", "ASC"]],
    });

    res.json(mensagens);

  } catch (err) {
    console.error("ERRO AO BUSCAR MENSAGENS:", err);
    res.status(500).json({ erro: "Erro ao buscar mensagens" });
  }
});

// ===============================
//  Enviar mensagem (texto OU imagem)
// ===============================
router.post("/:ticketId", auth, async (req, res) => {
  try {
    const { ticketId } = req.params;
    const { texto, imagem } = req.body;

    if (!texto && !imagem) {
      return res.status(400).json({ erro: "Mensagem vazia" });
    }

    // PERMISSÃO
    if (req.user.tipo !== "admin") {
      const ticket = await Ticket.findByPk(ticketId);
      if (!ticket || ticket.usuario_id !== req.user.id) {
        return res.status(403).json({ erro: "Acesso negado" });
      }
    }

    const mensagem = await Message.create({
      texto: texto || null,
      imagem: imagem || null,
      ticket_id: ticketId,
      user_id: req.user.id,
    });

    // SOCKET
    const io = req.app.get("io");
    io.to(`ticket-${ticketId}`).emit("chat:message", {
      id: mensagem.id,
      texto: mensagem.texto,
      imagem: mensagem.imagem,
      ticket_id: mensagem.ticket_id,
      user_id: mensagem.user_id,
      createdAt: mensagem.createdAt,
    });

    res.status(201).json(mensagem);

  } catch (err) {
    console.error("ERRO AO ENVIAR MENSAGEM:", err);
    res.status(500).json({ erro: "Erro ao enviar mensagem" });
  }
});

// ===============================
// UPLOAD DE IMAGEM
// ===============================
router.post("/:ticketId/upload", auth, upload.single("imagem"), async (req, res) => {
  try {
    console.log("➡️ UPLOAD INICIADO");

    const { ticketId } = req.params;
    console.log("ticketId:", ticketId);

    console.log("req.file:", req.file);
    console.log("req.user:", req.user);

    if (!req.file) {
      console.log("❌ Nenhum arquivo recebido");
      return res.status(400).json({ erro: "Nenhuma imagem enviada" });
    }

    // Verificar ticket
    const ticket = await Ticket.findByPk(ticketId);
    console.log("ticket encontrado:", ticket?.id);

    if (!ticket) {
      console.log("❌ Ticket não encontrado");
      return res.status(404).json({ erro: "Ticket não encontrado" });
    }

    if (req.user.tipo !== "admin" && ticket.usuario_id !== req.user.id) {
      console.log("❌ Acesso negado");
      return res.status(403).json({ erro: "Acesso negado" });
    }

    console.log("➡️ Criando mensagem no banco...");

    const mensagem = await Message.create({
      texto: null,
      imagem: req.file.filename,
      ticket_id: ticketId,
      user_id: req.user.id,
    });

    console.log("✅ Mensagem criada:", mensagem.id);

    const mensagemCompleta = await Message.findByPk(mensagem.id, {
      include: [{
        model: User,
        as: "usuario",
        attributes: ["id", "nome", "setor", "tipo"]
      }]
    });

    console.log("➡️ Emitindo socket");

    const io = req.app.get("io");
    io.to(`ticket-${ticketId}`).emit("chat:message", mensagemCompleta);

    res.json({
      ok: true,
      mensagem: "Imagem enviada com sucesso",
      data: mensagemCompleta
    });

  } catch (err) {
    console.error("🔥 ERRO NO UPLOAD:", err);
    res.status(500).json({ erro: "Erro ao enviar imagem" });
  }
});


module.exports = router;
