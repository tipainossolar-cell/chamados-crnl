module.exports = function (req, res, next) {
  if (req.user.tipo !== "admin") {
    return res.status(403).json({ erro: "Acesso negado: somente administradores" });
  }
  next();
};
