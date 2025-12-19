// src/routes/tickets.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { Ticket, User } = require("../models");

//  Criar chamado
router.post("/", auth, async (req, res) => {
  try {
    const { titulo, descricao, prioridade, setor } = req.body;

    const ticket = await Ticket.create({
      titulo,
      descricao,
      prioridade,
      setor,
      usuario_id: req.user.id,
    });

    res.status(201).json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao criar chamado" });
  }
});

//  Listar chamados (com filtros)
router.get("/", auth, async (req, res) => {
  try {
    const { status, prioridade, usuario_id, tecnico_id, setor } = req.query;

    const where = {};

    // 🔐 PERMISSÃO:
    if (req.user.tipo === "user") {
      // usuário comum só pode ver os próprios tickets
      where.usuario_id = req.user.id;
    } else {
      // admin pode aplicar filtros
      if (usuario_id) where.usuario_id = usuario_id;
      if (tecnico_id) where.tecnico_id = tecnico_id;
    }

    if (status) where.status = status;
    if (prioridade) where.prioridade = prioridade;
    if (setor) where.setor = setor;

    const tickets = await Ticket.findAll({
      where,
      include: [
        { model: User, as: "usuario", attributes: ["id", "nome", "setor"] },
        { model: User, as: "tecnico", attributes: ["id", "nome"] }
      ],
      order: [["created_at", "DESC"]]
    });

    res.json(tickets);

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao listar chamados" });
  }
});


//  Atualizar chamado
router.put("/:id", auth, async (req, res) => {
  try {
    const { status, prioridade, tecnico_id, titulo, descricao, setor } = req.body;

    // Buscar ticket pelo ID
    const ticket = await Ticket.findByPk(req.params.id);

    if (!ticket) {
      return res.status(404).json({ erro: "Chamado não encontrado" });
    }

    // Atualizar somente campos enviados
    if (status) ticket.status = status;
    if (prioridade) ticket.prioridade = prioridade;
    if (tecnico_id) ticket.tecnico_id = tecnico_id;
    if (titulo) ticket.titulo = titulo;
    if (descricao) ticket.descricao = descricao;
    if (setor) ticket.setor = setor;

    await ticket.save();

    res.json(ticket);

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao atualizar chamado" });
  }
});

//  Deletar chamado
const isAdmin = require("../middleware/isAdmin");

router.delete("/:id", auth, isAdmin, async (req, res) => {

  try {
    const ticket = await Ticket.findByPk(req.params.id);

    if (!ticket) {
      return res.status(404).json({ erro: "Chamado não encontrado" });
    }

    await ticket.destroy();

    res.json({ mensagem: "Chamado deletado com sucesso!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao deletar chamado" });
  }
});

//  Atribuir técnico ao chamado
router.patch("/:id/assign", auth, isAdmin, async (req, res) => {

  try {
    const { tecnico_id } = req.body;

    if (!tecnico_id) {
      return res.status(400).json({ erro: "tecnico_id é obrigatório" });
    }

    // Verificar se o ticket existe
    const ticket = await Ticket.findByPk(req.params.id);
    if (!ticket) {
      return res.status(404).json({ erro: "Chamado não encontrado" });
    }

    // Atualizar técnico responsável
    ticket.tecnico_id = tecnico_id;

    // Se o ticket ainda está "novo", muda para "em_atendimento"
    if (ticket.status === "novo") {
      ticket.status = "em_atendimento";
    }

    await ticket.save();

    res.json({
      mensagem: "Técnico atribuído com sucesso!",
      ticket
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao atribuir técnico" });
  }
});

// ===============================
//  OBTER UM TICKET POR ID
// ===============================
router.get("/:id", auth, async (req, res) => {
  try {
    const { id } = req.params;

    const ticket = await Ticket.findByPk(id, {
      include: [
        { model: User, as: "usuario", attributes: ["id", "nome", "setor"] },
        { model: User, as: "tecnico", attributes: ["id", "nome", "setor"] },
      ],
    });

    if (!ticket) {
      return res.status(404).json({ erro: "Chamado não encontrado" });
    }

    // Usuário comum só vê tickets dele
    if (req.user.tipo !== "admin" && ticket.usuario_id !== req.user.id) {
      return res.status(403).json({ erro: "Acesso negado" });
    }

    res.json(ticket);

  } catch (err) {
    console.error("ERRO AO BUSCAR TICKET:", err);
    res.status(500).json({ erro: "Erro ao buscar ticket" });
  }
});


module.exports = router;
