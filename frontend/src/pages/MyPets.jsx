import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { petAPI } from '../api';
import { useToast } from '../components/Toast.jsx';
import PetCard from '../components/PetCard.jsx';
import './MyPets.css';

const MyPets = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedCooldowns, setFeedCooldowns] = useState({});

  useEffect(() => {
    fetchPets();
    const timer = setInterval(updateCooldowns, 1000);
    return () => clearInterval(timer);
  }, []);

  const fetchPets = async () => {
    try {
      const res = await petAPI.getMyPets();
      if (res.code === 200) {
        setPets(res.data);
        initCooldowns(res.data);
      }
    } catch (err) {
      toast.error('获取宠物列表失败');
    } finally {
      setLoading(false);
    }
  };

  const initCooldowns = (petsData) => {
    const cooldowns = {};
    const now = Date.now();
    const cooldownMs = 30 * 60 * 1000;

    petsData.forEach(pet => {
      if (pet.lastFedAt) {
        const lastFed = new Date(pet.lastFedAt).getTime();
        const remaining = cooldownMs - (now - lastFed);
        if (remaining > 0) {
          cooldowns[pet.id] = Math.ceil(remaining / (60 * 1000));
        } else {
          cooldowns[pet.id] = 0;
        }
      } else {
        cooldowns[pet.id] = 0;
      }
    });

    setFeedCooldowns(cooldowns);
  };

  const updateCooldowns = () => {
    setFeedCooldowns(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(id => {
        if (next[id] > 0) {
          next[id] -= 1 / 60;
          if (next[id] < 0) next[id] = 0;
        }
      });
      return next;
    });
  };

  const handleFeed = async (petId) => {
    try {
      const res = await petAPI.feed(petId);
      if (res.code === 200) {
        toast.success('喂食成功，宠物很开心！');
        fetchPets();
      } else {
        toast.error(res.message || '喂食失败');
      }
    } catch (err) {
      toast.error(err.message || '喂食失败');
    }
  };

  const handlePet = async (petId) => {
    try {
      const res = await petAPI.pet(petId);
      if (res.code === 200) {
        toast.success('抚摸成功，宠物心情变好了！');
        fetchPets();
      } else {
        toast.error(res.message || '抚摸失败');
      }
    } catch (err) {
      toast.error(err.message || '抚摸失败');
    }
  };

  const handleRename = (petId, currentName) => {
    const newName = prompt('请输入新的昵称（2-12个字符）：', currentName);
    if (newName === null) return;

    const trimmed = newName.trim();
    if (trimmed.length < 2 || trimmed.length > 12) {
      toast.error('昵称长度需在2-12个字符之间');
      return;
    }
    if (/[<>&'";]/.test(trimmed)) {
      toast.error('昵称包含非法字符');
      return;
    }

    petAPI.rename(petId, trimmed)
      .then(res => {
        if (res.code === 200) {
          toast.success('改名成功！');
          fetchPets();
        } else {
          toast.error(res.message || '改名失败');
        }
      })
      .catch(err => {
        toast.error(err.message || '改名失败');
      });
  };

  const handleSetDisplay = async (petId) => {
    try {
      const res = await petAPI.setDisplay(petId);
      if (res.code === 200) {
        toast.success('已设为展示宠物');
        fetchPets();
      } else {
        toast.error(res.message || '设置失败');
      }
    } catch (err) {
      toast.error(err.message || '设置失败');
    }
  };

  const handlePetClick = (petId) => {
    navigate(`/my-pets/${petId}`);
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">加载中...</div>
      </div>
    );
  }

  return (
    <div className="container">
      <h1 className="page-title">🐾 我的宠物</h1>

      {pets.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🐾</div>
          <p className="empty-state-text">还没有宠物，快去宠物大厅领养一只吧！</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/hall')}
          >
            去领养
          </button>
        </div>
      ) : (
        <div className="pets-grid">
          {pets.map(pet => (
            <PetCard
              key={pet.id}
              pet={pet}
              onClick={() => handlePetClick(pet.id)}
              showActions={true}
              onFeed={() => handleFeed(pet.id)}
              onPet={() => handlePet(pet.id)}
              onRename={() => handleRename(pet.id, pet.name)}
              onSetDisplay={() => handleSetDisplay(pet.id)}
              feedCooldown={Math.ceil(feedCooldowns[pet.id] || 0)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPets;
