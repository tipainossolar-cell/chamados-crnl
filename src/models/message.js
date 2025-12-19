const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");
const User = require("./user");
const Ticket = require("./ticket");

const Message = sequelize.define(
  "Message",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    texto: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    imagem: {
      type: DataTypes.TEXT,     // <-- ADICIONADO!
      allowNull: true,
    }
  },
  {
    tableName: "messages",
    underscored: true,
  }
);

// usuário que enviou
Message.belongsTo(User, { foreignKey: "user_id", as: "usuario" });
User.hasMany(Message, { foreignKey: "user_id", as: "mensagens" });

// ticket onde foi enviado
Message.belongsTo(Ticket, { foreignKey: "ticket_id", as: "ticket" });
Ticket.hasMany(Message, { foreignKey: "ticket_id", as: "mensagens" });

module.exports = Message;
