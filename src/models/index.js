// src/models/index.js
const sequelize = require("../config/database");
const User = require("./user");
const Ticket = require("./ticket");
const Message = require("./message");

module.exports = {
  sequelize,
  User,
  Ticket,
  Message,
};
