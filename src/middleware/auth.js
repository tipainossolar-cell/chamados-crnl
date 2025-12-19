const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const header = req.headers["authorization"];

  if (!header) return res.status(401).json({ erro: "Token não enviado" });

  const [bearer, token] = header.split(" ");

  if (bearer !== "Bearer" || !token)
    return res.status(401).json({ erro: "Token inválido" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ erro: "Token expirado ou inválido" });
  }
};
