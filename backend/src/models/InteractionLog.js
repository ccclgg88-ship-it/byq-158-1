const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InteractionLog = sequelize.define('InteractionLog', {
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
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'pet_id',
    references: {
      model: 'pets',
      key: 'id'
    }
  },
  petName: {
    type: DataTypes.STRING(50),
    allowNull: false,
    field: 'pet_name'
  },
  interactionType: {
    type: DataTypes.STRING(20),
    allowNull: false,
    field: 'interaction_type'
  },
  description: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  moodChange: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'mood_change'
  },
  hungerChange: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'hunger_change'
  },
  energyChange: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'energy_change'
  }
}, {
  tableName: 'interaction_logs',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['user_id', 'created_at']
    }
  ]
});

module.exports = InteractionLog;
