const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('Message', {
    Id: {
      type: DataTypes.UUID,
      allowNull: false,
      primaryKey: true
    },
    RoomId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    SenderId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    Content: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    CreatedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    IsRead: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false
    },
    UpdatedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    Type: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: "text"
    }
  }, {
    sequelize,
    tableName: 'Messages',
    schema: 'public',
    timestamps: false,
    indexes: [
      {
        name: "Messages_pkey",
        unique: true,
        fields: [
          { name: "Id" },
        ]
      },
    ]
  });
};
