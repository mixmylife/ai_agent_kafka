var DataTypes = require("sequelize").DataTypes;
var _Message = require("./message");
var _Room = require("./room");
var _RoomMember = require("./roomMember");
var _User = require("./user");

function initModels(sequelize) {
  var Message = _Message(sequelize, DataTypes);
  var Room = _Room(sequelize, DataTypes);
  var RoomMember = _RoomMember(sequelize, DataTypes);
  var User = _User(sequelize, DataTypes);


  return {
    Message,
    Room,
    RoomMember,
    User,
  };
}
module.exports = initModels;
module.exports.initModels = initModels;
module.exports.default = initModels;
