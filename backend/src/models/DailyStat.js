const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DailyStat = sequelize.define('DailyStat', {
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
  statDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'stat_date'
  },
  interactionCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'interaction_count'
  },
  feedCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'feed_count'
  },
  petCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'pet_count'
  },
  avgMood: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0,
    field: 'avg_mood'
  },
  durationMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'duration_minutes'
  }
}, {
  tableName: 'daily_stats',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'stat_date']
    }
  ]
});

module.exports = DailyStat;
