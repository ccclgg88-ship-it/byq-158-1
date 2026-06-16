const express = require('express');
const { Op } = require('sequelize');
const dayjs = require('dayjs');
const InteractionLog = require('../models/InteractionLog');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.get('/logs', authenticateToken, async (req, res) => {
  try {
    const { page = 1, pageSize = 10, date, type } = req.query;
    const userId = req.user.userId;

    const where = { userId };

    if (date) {
      const startOfDay = dayjs(date).startOf('day').toDate();
      const endOfDay = dayjs(date).endOf('day').toDate();
      where.created_at = {
        [Op.between]: [startOfDay, endOfDay]
      };
    }

    if (type && type !== 'all') {
      where.interactionType = type;
    }

    const offset = (page - 1) * pageSize;
    const limit = parseInt(pageSize);

    const { count, rows } = await InteractionLog.findAndCountAll({
      where,
      order: [['created_at', 'DESC']],
      offset,
      limit
    });

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        list: rows,
        total: count,
        page: parseInt(page),
        pageSize: limit,
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get interaction logs error:', error);
    res.status(500).json({
      code: 500,
      message: '获取互动记录失败',
      data: null
    });
  }
});

router.get('/mood-history/:petId', authenticateToken, async (req, res) => {
  try {
    const { petId } = req.params;
    const { days = 7 } = req.query;

    const startDate = dayjs().subtract(days - 1, 'day').startOf('day').toDate();

    const logs = await InteractionLog.findAll({
      where: {
        userId: req.user.userId,
        petId,
        created_at: {
          [Op.gte]: startDate
        }
      },
      order: [['created_at', 'ASC']]
    });

    res.json({
      code: 200,
      message: '获取成功',
      data: logs
    });
  } catch (error) {
    console.error('Get mood history error:', error);
    res.status(500).json({
      code: 500,
      message: '获取心情历史失败',
      data: null
    });
  }
});

module.exports = router;
