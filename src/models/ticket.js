// src/models/ticket.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const User = require("./user");

const Ticket = sequelize.define(
  "Ticket",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    titulo: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    descricao: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    prioridade: {
      type: DataTypes.ENUM("baixa", "media", "alta", "urgente"),
      defaultValue: "media",
    },
    status: {
      type: DataTypes.ENUM("novo", "em_atendimento", "resolvido", "fechado"),
      defaultValue: "novo",
    },
    setor: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: "tickets",
    underscored: true,
  }
);

// Relacionamentos com User
Ticket.belongsTo(User, { foreignKey: "usuario_id", as: "usuario" });
User.hasMany(Ticket, { foreignKey: "usuario_id", as: "chamados" });

Ticket.belongsTo(User, { foreignKey: "tecnico_id", as: "tecnico" });
User.hasMany(Ticket, { foreignKey: "tecnico_id", as: "atendimentos" });

module.exports = Ticket;
