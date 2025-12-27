const Sequelize = require("sequelize");
const sequelize = require("../config/db");
const initModels = require("./init-models");

const db = initModels(sequelize);
db.Sequelize = Sequelize;
db.sequelize = sequelize;

module.exports = db;
