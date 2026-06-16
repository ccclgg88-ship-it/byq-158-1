const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  nickname: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  displayPetId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'display_pet_id'
  },
  lastLoginDate: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    field: 'last_login_date'
  },
  consecutiveLoginDays: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'consecutive_login_days'
  }
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = User;
