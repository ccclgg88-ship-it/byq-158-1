const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const sequelize = require('./config/database');
const User = require('./models/User');
const Pet = require('./models/Pet');
const InteractionLog = require('./models/InteractionLog');
const DailyStat = require('./models/DailyStat');

const authRoutes = require('./routes/auth');
const petRoutes = require('./routes/pets');
const interactionRoutes = require('./routes/interactions');
const statsRoutes = require('./routes/stats');

const petBreeds = require('./data/petBreeds');

require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8003;

app.use(cors({
  origin: ['http://localhost:3014', 'http://frontend:3014'],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/interactions', interactionRoutes);
app.use('/api/stats', statsRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    code: 200,
    message: '服务运行正常',
    data: {
      status: 'ok',
      timestamp: new Date().toISOString()
    }
  });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    code: 500,
    message: '服务器内部错误',
    data: null
  });
});

async function initDatabase() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功');

    await sequelize.sync({ force: false });
    console.log('数据库表同步完成');

    await seedTestData();

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`服务器运行在 http://0.0.0.0:${PORT}`);
    });
  } catch (error) {
    console.error('数据库初始化失败:', error);
    process.exit(1);
  }
}

async function seedTestData() {
  try {
    const testEmail = 'test@example.com';
    const existingUser = await User.findOne({ where: { email: testEmail } });

    if (!existingUser) {
      console.log('正在创建测试账号...');

      const hashedPassword = await bcrypt.hash('123456', 10);
      const user = await User.create({
        email: testEmail,
        password: hashedPassword,
        nickname: '测试用户',
        lastLoginDate: new Date(),
        consecutiveLoginDays: 3
      });

      const breed1 = petBreeds[0];
      const pet1 = await Pet.create({
        userId: user.id,
        name: '橘小肥',
        breed: breed1.name,
        breedType: breed1.type,
        level: 2,
        exp: 50,
        mood: 85,
        hunger: 70,
        energy: 65,
        personality: breed1.personality,
        isDisplay: true
      });

      const breed2 = petBreeds[2];
      const pet2 = await Pet.create({
        userId: user.id,
        name: '柴团团',
        breed: breed2.name,
        breedType: breed2.type,
        level: 1,
        exp: 30,
        mood: 92,
        hunger: 88,
        energy: 95,
        personality: breed2.personality,
        isDisplay: false
      });

      await user.update({ displayPetId: pet1.id });

      const today = new Date();
      for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);

        const logs = [
          { type: 'feed', desc: '喂食了', mood: 5, hunger: 25, energy: 0 },
          { type: 'pet', desc: '抚摸了', mood: 10, hunger: 0, energy: -5 },
          { type: 'pet', desc: '抚摸了', mood: 8, hunger: 0, energy: -3 }
        ];

        if (i === 0) {
          logs.push({ type: 'feed', desc: '喂食了', mood: 5, hunger: 20, energy: 0 });
        }

        for (let j = 0; j < logs.length; j++) {
          const logDate = new Date(date);
          logDate.setHours(9 + j * 3, Math.floor(Math.random() * 60), 0);

          await InteractionLog.create({
            userId: user.id,
            petId: pet1.id,
            petName: pet1.name,
            interactionType: logs[j].type,
            description: `${logs[j].desc}${pet1.name}`,
            moodChange: logs[j].mood,
            hungerChange: logs[j].hunger,
            energyChange: logs[j].energy,
            created_at: logDate,
            updated_at: logDate
          });
        }
      }

      console.log('测试账号创建成功:');
      console.log('  邮箱: test@example.com');
      console.log('  密码: 123456');
      console.log('  已预置2只宠物和7天互动记录');
    }
  } catch (error) {
    console.error('初始化测试数据失败:', error);
  }
}

initDatabase();
