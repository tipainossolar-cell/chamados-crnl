const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { User } = require("../models");

const router = express.Router();

//  ROTA TEMPORÁRIA PARA CRIAR ADMIN (DEPOIS REMOVER) 🚨
router.get("/criar-admin", async (req, res) => {
  try {
    const bcrypt = require("bcryptjs");

    const senhaHash = await bcrypt.hash("123456", 10);

    const user = await User.create({
      nome: "Admin",
      email: "admin@empresa.com",
      senha: senhaHash,
      setor: "TI",
      tipo: "admin"
    });

    res.json({
      mensagem: "Admin criado com sucesso!",
      user
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao criar admin" });
  }
});


//  Registrar usuário
router.post("/register", async (req, res) => {
  try {
    const { nome, email, senha, setor, tipo } = req.body;

    const existe = await User.findOne({ where: { email } });
    if (existe) {
      return res.status(400).json({ erro: "E-mail já cadastrado" });
    }

    const hash = await bcrypt.hash(senha, 10);

    const user = await User.create({
      nome,
      email,
      senha: hash,
      setor,
      tipo: tipo || "usuario",
    });

    return res.status(201).json({
      id: user.id,
      nome: user.nome,
      email: user.email,
      setor: user.setor,
      tipo: user.tipo,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ erro: "Erro ao registrar usuário" });
  }
});

//  Login
router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ erro: "Credenciais inválidas" });

    const ok = await bcrypt.compare(senha, user.senha);
    if (!ok) return res.status(401).json({ erro: "Credenciais inválidas" });

    const payload = {
      id: user.id,
      nome: user.nome,
      email: user.email,
      tipo: user.tipo,
      setor: user.setor,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "8h",
    });

    return res.json({ token, usuario: payload });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: "Erro ao fazer login" });
  }
});

module.exports = router;
