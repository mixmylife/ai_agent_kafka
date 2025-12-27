const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('RoomMember', {
    RoomId: {
      type: DataTypes.UUID,
      allowNull: false,
      primaryKey: true
    },
    UserId: {
      type: DataTypes.UUID,
      allowNull: false,
      primaryKey: true
    },
    JoinAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    Active: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: true
    }
  }, {
    sequelize,
    tableName: 'RoomMembers',
    schema: 'public',
    timestamps: false,
    indexes: [
      {
        name: "RoomMembers_pkey",
        unique: true,
        fields: [
          { name: "RoomId" },
          { name: "UserId" },
        ]
      },
    ]
  });
};
