const express = require('express');
const dayjs = require('dayjs');
const Pet = require('../models/Pet');
const User = require('../models/User');
const InteractionLog = require('../models/InteractionLog');
const petBreeds = require('../data/petBreeds');
const { authenticateToken } = require('../middleware/auth');
require('dotenv').config();

const router = express.Router();

const MAX_PETS = parseInt(process.env.MAX_PETS_PER_USER) || 3;
const FEED_COOLDOWN = parseInt(process.env.FEED_COOLDOWN_MINUTES) || 30;

router.get('/breeds', (req, res) => {
  const breeds = petBreeds.map(breed => ({
    type: breed.type,
    name: breed.name,
    personality: breed.personality,
    description: breed.description,
    color: breed.color,
    emoji: breed.emoji,
    baseMood: breed.baseMood,
    baseHunger: breed.baseHunger,
    baseEnergy: breed.baseEnergy
  }));

  res.json({
    code: 200,
    message: '获取成功',
    data: {
      breeds,
      maxPetsPerUser: MAX_PETS
    }
  });
});

router.get('/my-pets', authenticateToken, async (req, res) => {
  try {
    const pets = await Pet.findAll({
      where: { userId: req.user.userId },
      order: [['is_display', 'DESC'], ['created_at', 'DESC']]
    });

    res.json({
      code: 200,
      message: '获取成功',
      data: pets
    });
  } catch (error) {
    console.error('Get pets error:', error);
    res.status(500).json({
      code: 500,
      message: '获取宠物列表失败',
      data: null
    });
  }
});

router.get('/my-pets/:id', authenticateToken, async (req, res) => {
  try {
    const pet = await Pet.findOne({
      where: { id: req.params.id, userId: req.user.userId }
    });

    if (!pet) {
      return res.status(404).json({
        code: 404,
        message: '宠物不存在',
        data: null
      });
    }

    res.json({
      code: 200,
      message: '获取成功',
      data: pet
    });
  } catch (error) {
    console.error('Get pet detail error:', error);
    res.status(500).json({
      code: 500,
      message: '获取宠物详情失败',
      data: null
    });
  }
});

router.post('/adopt', authenticateToken, async (req, res) => {
  try {
    const { breedName, name } = req.body;

    if (!breedName || !name) {
      return res.status(400).json({
        code: 400,
        message: '请选择品种并填写宠物昵称',
        data: null
      });
    }

    if (name.length < 2 || name.length > 12) {
      return res.status(400).json({
        code: 400,
        message: '昵称长度需在2-12个字符之间',
        data: null
      });
    }

    const invalidChars = /[<>&'";]/;
    if (invalidChars.test(name)) {
      return res.status(400).json({
        code: 400,
        message: '昵称包含非法字符',
        data: null
      });
    }

    const breed = petBreeds.find(b => b.name === breedName);
    if (!breed) {
      return res.status(400).json({
        code: 400,
        message: '不存在该品种',
        data: null
      });
    }

    const petCount = await Pet.count({ where: { userId: req.user.userId } });
    if (petCount >= MAX_PETS) {
      return res.status(400).json({
        code: 400,
        message: `最多只能领养${MAX_PETS}只宠物`,
        data: null
      });
    }

    const isFirstPet = petCount === 0;

    const pet = await Pet.create({
      userId: req.user.userId,
      name: name,
      breed: breed.name,
      breedType: breed.type,
      mood: breed.baseMood,
      hunger: breed.baseHunger,
      energy: breed.baseEnergy,
      personality: breed.personality,
      isDisplay: isFirstPet
    });

    if (isFirstPet) {
      await User.update(
        { displayPetId: pet.id },
        { where: { id: req.user.userId } }
      );
    }

    await InteractionLog.create({
      userId: req.user.userId,
      petId: pet.id,
      petName: pet.name,
      interactionType: 'adopt',
      description: `领养了${pet.name}`,
      moodChange: 0,
      hungerChange: 0,
      energyChange: 0
    });

    res.json({
      code: 200,
      message: '领养成功',
      data: pet
    });
  } catch (error) {
    console.error('Adopt pet error:', error);
    res.status(500).json({
      code: 500,
      message: '领养失败，请稍后重试',
      data: null
    });
  }
});

router.post('/my-pets/:id/feed', authenticateToken, async (req, res) => {
  try {
    const pet = await Pet.findOne({
      where: { id: req.params.id, userId: req.user.userId }
    });

    if (!pet) {
      return res.status(404).json({
        code: 404,
        message: '宠物不存在',
        data: null
      });
    }

    const now = new Date();
    if (pet.lastFedAt) {
      const diffMinutes = (now - new Date(pet.lastFedAt)) / (1000 * 60);
      if (diffMinutes < FEED_COOLDOWN) {
        const remaining = Math.ceil(FEED_COOLDOWN - diffMinutes);
        return res.status(400).json({
          code: 400,
          message: `喂食冷却中，还需等待${remaining}分钟`,
          data: null
        });
      }
    }

    const hungerIncrease = 25;
    const moodIncrease = 5;
    const newHunger = Math.min(100, pet.hunger + hungerIncrease);
    const newMood = Math.min(100, pet.mood + moodIncrease);

    await pet.update({
      hunger: newHunger,
      mood: newMood,
      lastFedAt: now,
      exp: pet.exp + 10
    });

    await checkLevelUp(pet);

    await InteractionLog.create({
      userId: req.user.userId,
      petId: pet.id,
      petName: pet.name,
      interactionType: 'feed',
      description: `喂食了${pet.name}`,
      moodChange: moodIncrease,
      hungerChange: hungerIncrease,
      energyChange: 0
    });

    res.json({
      code: 200,
      message: '喂食成功',
      data: {
        pet: await Pet.findByPk(pet.id),
        cooldownMinutes: FEED_COOLDOWN
      }
    });
  } catch (error) {
    console.error('Feed pet error:', error);
    res.status(500).json({
      code: 500,
      message: '喂食失败，请稍后重试',
      data: null
    });
  }
});

router.post('/my-pets/:id/pet', authenticateToken, async (req, res) => {
  try {
    const pet = await Pet.findOne({
      where: { id: req.params.id, userId: req.user.userId }
    });

    if (!pet) {
      return res.status(404).json({
        code: 404,
        message: '宠物不存在',
        data: null
      });
    }

    const moodIncrease = 10;
    const energyDecrease = 5;
    const newMood = Math.min(100, pet.mood + moodIncrease);
    const newEnergy = Math.max(0, pet.energy - energyDecrease);

    await pet.update({
      mood: newMood,
      energy: newEnergy,
      lastPettedAt: new Date(),
      exp: pet.exp + 5
    });

    await checkLevelUp(pet);

    await InteractionLog.create({
      userId: req.user.userId,
      petId: pet.id,
      petName: pet.name,
      interactionType: 'pet',
      description: `抚摸了${pet.name}`,
      moodChange: moodIncrease,
      hungerChange: 0,
      energyChange: -energyDecrease
    });

    res.json({
      code: 200,
      message: '抚摸成功，宠物很开心',
      data: {
        pet: await Pet.findByPk(pet.id)
      }
    });
  } catch (error) {
    console.error('Pet pet error:', error);
    res.status(500).json({
      code: 500,
      message: '抚摸失败，请稍后重试',
      data: null
    });
  }
});

router.put('/my-pets/:id/rename', authenticateToken, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || name.length < 2 || name.length > 12) {
      return res.status(400).json({
        code: 400,
        message: '昵称长度需在2-12个字符之间',
        data: null
      });
    }

    const invalidChars = /[<>&'";]/;
    if (invalidChars.test(name)) {
      return res.status(400).json({
        code: 400,
        message: '昵称包含非法字符',
        data: null
      });
    }

    const pet = await Pet.findOne({
      where: { id: req.params.id, userId: req.user.userId }
    });

    if (!pet) {
      return res.status(404).json({
        code: 404,
        message: '宠物不存在',
        data: null
      });
    }

    const oldName = pet.name;
    await pet.update({ name });

    await InteractionLog.create({
      userId: req.user.userId,
      petId: pet.id,
      petName: name,
      interactionType: 'rename',
      description: `将${oldName}改名为${name}`,
      moodChange: 0,
      hungerChange: 0,
      energyChange: 0
    });

    res.json({
      code: 200,
      message: '改名成功',
      data: pet
    });
  } catch (error) {
    console.error('Rename pet error:', error);
    res.status(500).json({
      code: 500,
      message: '改名失败，请稍后重试',
      data: null
    });
  }
});

router.post('/my-pets/:id/display', authenticateToken, async (req, res) => {
  try {
    const pet = await Pet.findOne({
      where: { id: req.params.id, userId: req.user.userId }
    });

    if (!pet) {
      return res.status(404).json({
        code: 404,
        message: '宠物不存在',
        data: null
      });
    }

    await Pet.update(
      { isDisplay: false },
      { where: { userId: req.user.userId } }
    );

    await pet.update({ isDisplay: true });
    await User.update(
      { displayPetId: pet.id },
      { where: { id: req.user.userId } }
    );

    res.json({
      code: 200,
      message: '设为展示宠物成功',
      data: pet
    });
  } catch (error) {
    console.error('Set display pet error:', error);
    res.status(500).json({
      code: 500,
      message: '设置失败，请稍后重试',
      data: null
    });
  }
});

async function checkLevelUp(pet) {
  const expNeeded = pet.level * 100;
  if (pet.exp >= expNeeded) {
    await pet.update({
      level: pet.level + 1,
      exp: pet.exp - expNeeded
    });

    await InteractionLog.create({
      userId: pet.userId,
      petId: pet.id,
      petName: pet.name,
      interactionType: 'levelup',
      description: `${pet.name}升级到了Lv.${pet.level + 1}！`,
      moodChange: 15,
      hungerChange: 0,
      energyChange: 0
    });

    return true;
  }
  return false;
}

module.exports = router;
