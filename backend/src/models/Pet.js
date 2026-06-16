const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Pet = sequelize.define('Pet', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
    references: {
      model: 'users',
      key: 'id'
    }
  },
  petId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    unique: true,
    field: 'pet_id'
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  breed: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  breedType: {
    type: DataTypes.STRING(20),
    allowNull: false,
    field: 'breed_type'
  },
  level: {
    type: DataTypes.INTEGER,
    defaultValue: 1
  },
  exp: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  mood: {
    type: DataTypes.INTEGER,
    defaultValue: 80,
    validate: {
      min: 0,
      max: 100
    }
  },
  hunger: {
    type: DataTypes.INTEGER,
    defaultValue: 80,
    validate: {
      min: 0,
      max: 100
    }
  },
  energy: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
    validate: {
      min: 0,
      max: 100
    }
  },
  personality: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  lastFedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_fed_at'
  },
  lastPettedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'last_petted_at'
  },
  isDisplay: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_display'
  }
}, {
  tableName: 'pets',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Pet;
