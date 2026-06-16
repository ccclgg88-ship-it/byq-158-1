const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const dayjs = require('dayjs');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { email, password, nickname } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        code: 400,
        message: '邮箱和密码不能为空',
        data: null
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        code: 400,
        message: '密码长度至少为6位',
        data: null
      });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        code: 400,
        message: '该邮箱已被注册',
        data: null
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashedPassword,
      nickname: nickname || email.split('@')[0],
      lastLoginDate: dayjs().format('YYYY-MM-DD'),
      consecutiveLoginDays: 1
    });

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      code: 200,
      message: '注册成功',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          nickname: user.nickname,
          consecutiveLoginDays: user.consecutiveLoginDays
        }
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      code: 500,
      message: '注册失败，请稍后重试',
      data: null
    });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        code: 400,
        message: '邮箱和密码不能为空',
        data: null
      });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({
        code: 400,
        message: '邮箱或密码错误',
        data: null
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({
        code: 400,
        message: '邮箱或密码错误',
        data: null
      });
    }

    const today = dayjs().format('YYYY-MM-DD');
    const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD');
    
    let consecutiveDays = user.consecutiveLoginDays;
    if (user.lastLoginDate !== today) {
      if (user.lastLoginDate === yesterday) {
        consecutiveDays += 1;
      } else {
        consecutiveDays = 1;
      }
      await user.update({
        lastLoginDate: today,
        consecutiveLoginDays: consecutiveDays
      });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          nickname: user.nickname,
          consecutiveLoginDays: consecutiveDays,
          displayPetId: user.displayPetId
        }
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      code: 500,
      message: '登录失败，请稍后重试',
      data: null
    });
  }
});

router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.userId, {
      attributes: ['id', 'email', 'nickname', 'displayPetId', 'consecutiveLoginDays', 'lastLoginDate']
    });

    if (!user) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在',
        data: null
      });
    }

    res.json({
      code: 200,
      message: '获取成功',
      data: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        displayPetId: user.displayPetId,
        consecutiveLoginDays: user.consecutiveLoginDays,
        lastLoginDate: user.lastLoginDate
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      code: 500,
      message: '获取用户信息失败',
      data: null
    });
  }
});

router.post('/logout', authenticateToken, (req, res) => {
  res.json({
    code: 200,
    message: '退出登录成功',
    data: null
  });
});

module.exports = router;
