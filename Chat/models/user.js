const Sequelize = require('sequelize');
module.exports = function(sequelize, DataTypes) {
  return sequelize.define('User', {
    Id: {
      type: DataTypes.UUID,
      allowNull: false,
      primaryKey: true
    },
    FirstName: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    LastName: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    FullName: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    Email: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    Phone: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    Gender: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    AvatarUrl: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    Status: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    GoogleMetadata: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    FacebookMetadata: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    Birthday: {
      type: DataTypes.DATE,
      allowNull: true
    },
    Address: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    CreatedAt: {
      type: DataTypes.DATE,
      allowNull: false
    },
    IsDeleted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    Username: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    IsGuest: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    DeviceId: {
      type: DataTypes.STRING(1000),
      allowNull: true
    },
    IsDeactive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    FullNameUnSign: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    ModifiedTime: {
      type: DataTypes.DATE,
      allowNull: true
    },
    ModifiedById: {
      type: DataTypes.UUID,
      allowNull: true
    },
    CreatedById: {
      type: DataTypes.UUID,
      allowNull: true
    },
    CurrentLatitude: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    CurrentLongitude: {
      type: DataTypes.STRING(200),
      allowNull: true
    },
    LastUpdatedLocation: {
      type: DataTypes.DATE,
      allowNull: true
    },
    IsSystemAdmin: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    IsTrusted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    SignatureUrl: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    Code: {
      type: DataTypes.STRING(8),
      allowNull: true
    },
    LockTimeRange: {
      type: DataTypes.STRING(100),
      allowNull: true
    }
  }, {
    sequelize,
    tableName: 'User',
    schema: 'public',
    timestamps: false,
    indexes: [
      {
        name: "User_pkey",
        unique: true,
        fields: [
          { name: "Id" },
        ]
      },
    ]
  });
};
