const express = require('express');
const { Op, fn, col, literal } = require('sequelize');
const dayjs = require('dayjs');
const Pet = require('../models/Pet');
const InteractionLog = require('../models/InteractionLog');
const User = require('../models/User');
const DailyStat = require('../models/DailyStat');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/summary', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const petCount = await Pet.count({ where: { userId } });

    const totalInteractions = await InteractionLog.count({ where: { userId } });

    const user = await User.findByPk(userId, {
      attributes: ['consecutiveLoginDays', 'lastLoginDate']
    });

    const today = dayjs().format('YYYY-MM-DD');
    const todayStart = dayjs().startOf('day').toDate();
    const todayEnd = dayjs().endOf('day').toDate();

    const todayInteractions = await InteractionLog.count({
      where: {
        userId,
        created_at: {
          [Op.between]: [todayStart, todayEnd]
        }
      }
    });

    const pets = await Pet.findAll({
      where: { userId },
      attributes: ['mood']
    });
    const avgMood = pets.length > 0
      ? Math.round(pets.reduce((sum, p) => sum + p.mood, 0) / pets.length)
      : 0;

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        petCount,
        totalInteractions,
        todayInteractions,
        consecutiveLoginDays: user?.consecutiveLoginDays || 0,
        lastLoginDate: user?.lastLoginDate,
        avgMood
      }
    });
  } catch (error) {
    console.error('Get stats summary error:', error);
    res.status(500).json({
      code: 500,
      message: '获取统计信息失败',
      data: null
    });
  }
});

router.get('/weekly', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const days = 7;

    const dailyData = [];
    const today = dayjs();

    for (let i = days - 1; i >= 0; i--) {
      const date = today.subtract(i, 'day');
      const dateStr = date.format('YYYY-MM-DD');
      const startOfDay = date.startOf('day').toDate();
      const endOfDay = date.endOf('day').toDate();

      const logs = await InteractionLog.findAll({
        where: {
          userId,
          created_at: {
            [Op.between]: [startOfDay, endOfDay]
          }
        }
      });

      const interactionCount = logs.length;
      const feedCount = logs.filter(l => l.interactionType === 'feed').length;
      const petCount = logs.filter(l => l.interactionType === 'pet').length;

      let durationMinutes = 0;
      if (logs.length > 0) {
        const firstLog = logs[logs.length - 1];
        const lastLog = logs[0];
        const diffMs = new Date(lastLog.created_at) - new Date(firstLog.created_at);
        durationMinutes = Math.max(Math.round(diffMs / (1000 * 60)), interactionCount * 2);
      }

      const pets = await Pet.findAll({ where: { userId } });
      const avgMood = pets.length > 0
        ? Math.round(pets.reduce((sum, p) => sum + p.mood, 0) / pets.length)
        : 0;

      dailyData.push({
        date: dateStr,
        dayName: date.format('ddd'),
        interactionCount,
        feedCount,
        petCount,
        durationMinutes,
        avgMood
      });
    }

    const totalDuration = dailyData.reduce((sum, d) => sum + d.durationMinutes, 0);
    const avgMoodWeek = dailyData.reduce((sum, d) => sum + d.avgMood, 0) / days;

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        dailyData,
        totalDuration,
        avgMood: Math.round(avgMoodWeek)
      }
    });
  } catch (error) {
    console.error('Get weekly stats error:', error);
    res.status(500).json({
      code: 500,
      message: '获取周统计失败',
      data: null
    });
  }
});

module.exports = router;
