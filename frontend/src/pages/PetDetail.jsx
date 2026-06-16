import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { petAPI, interactionAPI } from '../api';
import { useToast } from '../components/Toast.jsx';
import './PetDetail.css';

const PetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [feedCooldown, setFeedCooldown] = useState(0);
  const [moodHistory, setMoodHistory] = useState([]);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [nameError, setNameError] = useState('');
  const [renaming, setRenaming] = useState(false);

  useEffect(() => {
    fetchPetDetail();
    fetchMoodHistory();
    const timer = setInterval(updateCooldown, 1000);
    return () => clearInterval(timer);
  }, [id]);

  const fetchPetDetail = async () => {
    try {
      const res = await petAPI.getPetDetail(id);
      if (res.code === 200) {
        setPet(res.data);
        calcFeedCooldown(res.data);
      }
    } catch (err) {
      toast.error('获取宠物详情失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchMoodHistory = async () => {
    try {
      const res = await interactionAPI.getMoodHistory(id, 7);
      if (res.code === 200) {
        setMoodHistory(res.data);
      }
    } catch (err) {
      // 忽略心情历史加载错误
    }
  };

  const calcFeedCooldown = (petData) => {
    if (!petData.lastFedAt) {
      setFeedCooldown(0);
      return;
    }
    const now = Date.now();
    const lastFed = new Date(petData.lastFedAt).getTime();
    const cooldownMs = 30 * 60 * 1000;
    const remaining = cooldownMs - (now - lastFed);
    setFeedCooldown(remaining > 0 ? Math.ceil(remaining / (60 * 1000)) : 0);
  };

  const updateCooldown = () => {
    setFeedCooldown(prev => {
      if (prev <= 0) return 0;
      const next = prev - 1 / 60;
      return next > 0 ? next : 0;
    });
  };

  const handleFeed = async () => {
    try {
      const res = await petAPI.feed(id);
      if (res.code === 200) {
        toast.success('喂食成功，宠物很开心！');
        fetchPetDetail();
        fetchMoodHistory();
      } else {
        toast.error(res.message || '喂食失败');
      }
    } catch (err) {
      toast.error(err.message || '喂食失败');
    }
  };

  const handlePet = async () => {
    try {
      const res = await petAPI.pet(id);
      if (res.code === 200) {
        toast.success('抚摸成功，宠物心情变好了！');
        fetchPetDetail();
        fetchMoodHistory();
      } else {
        toast.error(res.message || '抚摸失败');
      }
    } catch (err) {
      toast.error(err.message || '抚摸失败');
    }
  };

  const handleSetDisplay = async () => {
    try {
      const res = await petAPI.setDisplay(id);
      if (res.code === 200) {
        toast.success('已设为展示宠物');
        fetchPetDetail();
      } else {
        toast.error(res.message || '设置失败');
      }
    } catch (err) {
      toast.error(err.message || '设置失败');
    }
  };

  const handleRenameClick = () => {
    setNewName(pet.name);
    setNameError('');
    setShowRenameModal(true);
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    setNewName(value);
    if (value) {
      if (value.length < 2 || value.length > 12) {
        setNameError('昵称长度需在2-12个字符之间');
      } else if (/[<>&'";]/.test(value)) {
        setNameError('昵称包含非法字符');
      } else {
        setNameError('');
      }
    } else {
      setNameError('');
    }
  };

  const handleConfirmRename = async () => {
    if (newName.length < 2 || newName.length > 12) {
      setNameError('昵称长度需在2-12个字符之间');
      return;
    }
    if (/[<>&'";]/.test(newName)) {
      setNameError('昵称包含非法字符');
      return;
    }

    setRenaming(true);
    try {
      const res = await petAPI.rename(id, newName.trim());
      if (res.code === 200) {
        toast.success('改名成功！');
        setShowRenameModal(false);
        fetchPetDetail();
      } else {
        toast.error(res.message || '改名失败');
      }
    } catch (err) {
      toast.error(err.message || '改名失败');
    } finally {
      setRenaming(false);
    }
  };

  const getMoodEmoji = (mood) => {
    if (mood >= 80) return '😊';
    if (mood >= 60) return '😐';
    if (mood >= 40) return '😟';
    return '😢';
  };

  const getBreedEmoji = (breedType) => {
    const emojis = {
      cat: '🐱',
      dog: '🐕',
      pig: '🐷',
      rabbit: '🐰',
      hamster: '🐹',
      panda: '🐼'
    };
    return emojis[breedType] || '🐾';
  };

  const getInteractionTypeInfo = (type) => {
    const types = {
      adopt: { label: '领养', icon: '🎉', color: '#9C27B0' },
      feed: { label: '喂食', icon: '🍖', color: '#FF9800' },
      pet: { label: '抚摸', icon: '🤚', color: '#4CAF50' },
      rename: { label: '改名', icon: '✏️', color: '#2196F3' },
      levelup: { label: '升级', icon: '⬆️', color: '#E91E63' }
    };
    return types[type] || { label: type, icon: '📌', color: '#999' };
  };

  const buildMoodChartData = () => {
    return moodHistory.map(log => ({
      time: dayjs(log.created_at).format('MM/DD HH:mm'),
      moodChange: log.moodChange,
      type: log.interactionType
    }));
  };

  if (loading) {
    return (
      <div className="container">
        <div className="loading">加载中...</div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="container">
        <div className="empty-state">
          <p>宠物不存在</p>
          <Link to="/my-pets">返回我的宠物</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container pet-detail-container">
      <button className="back-btn" onClick={() => navigate('/my-pets')}>
        ← 返回
      </button>

      <div className="pet-detail-card">
        <div className="detail-header">
          <div className={`detail-avatar ${pet.isDisplay ? 'featured' : ''}`}>
            <span className="detail-emoji">{getBreedEmoji(pet.breedType)}</span>
            {pet.isDisplay && <span className="detail-badge">⭐</span>}
          </div>
          <div className="detail-info">
            <h1 className="detail-name">{pet.name}</h1>
            <p className="detail-breed">{pet.breed} · Lv.{pet.level}</p>
            <p className="detail-personality">性格：{pet.personality}</p>
          </div>
        </div>

        <div className="detail-stats">
          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-icon">😊</span>
              <span className="stat-card-label">心情</span>
            </div>
            <div className="stat-card-value">{pet.mood}%</div>
            <div className="progress-bar">
              <div className="progress-fill progress-mood" style={{ width: `${pet.mood}%` }}></div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-icon">🍖</span>
              <span className="stat-card-label">饱腹</span>
            </div>
            <div className="stat-card-value">{pet.hunger}%</div>
            <div className="progress-bar">
              <div className="progress-fill progress-hunger" style={{ width: `${pet.hunger}%` }}></div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-icon">⚡</span>
              <span className="stat-card-label">精力</span>
            </div>
            <div className="stat-card-value">{pet.energy}%</div>
            <div className="progress-bar">
              <div className="progress-fill progress-energy" style={{ width: `${pet.energy}%` }}></div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-card-header">
              <span className="stat-card-icon">✨</span>
              <span className="stat-card-label">经验</span>
            </div>
            <div className="stat-card-value">{pet.exp}/{pet.level * 100}</div>
            <div className="progress-bar">
              <div className="progress-fill progress-exp" style={{ width: `${(pet.exp / (pet.level * 100)) * 100}%` }}></div>
            </div>
          </div>
        </div>

        <div className="detail-actions">
          <button
            className="action-btn-lg feed-btn-lg"
            onClick={handleFeed}
            disabled={feedCooldown > 0}
          >
            🍖 喂食
            {feedCooldown > 0 && <span className="cooldown-text">({Math.ceil(feedCooldown)}分钟)</span>}
          </button>
          <button className="action-btn-lg pet-btn-lg" onClick={handlePet}>
            🤚 抚摸
          </button>
          <button className="action-btn-lg rename-btn-lg" onClick={handleRenameClick}>
            ✏️ 改名
          </button>
          {!pet.isDisplay && (
            <button className="action-btn-lg display-btn-lg" onClick={handleSetDisplay}>
              ⭐ 设为展示
            </button>
          )}
        </div>

        <div className="detail-info-section">
          <h3 className="section-title">📋 宠物信息</h3>
          <div className="info-list">
            <div className="info-item">
              <span className="info-label">宠物ID</span>
              <span className="info-value">{pet.petId}</span>
            </div>
            <div className="info-item">
              <span className="info-label">领养时间</span>
              <span className="info-value">{dayjs(pet.createdAt).format('YYYY-MM-DD HH:mm')}</span>
            </div>
            <div className="info-item">
              <span className="info-label">上次喂食</span>
              <span className="info-value">{pet.lastFedAt ? dayjs(pet.lastFedAt).format('YYYY-MM-DD HH:mm') : '暂无'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">上次抚摸</span>
              <span className="info-value">{pet.lastPettedAt ? dayjs(pet.lastPettedAt).format('YYYY-MM-DD HH:mm') : '暂无'}</span>
            </div>
          </div>
        </div>

        <div className="detail-mood-section">
          <h3 className="section-title">😊 心情历史（近7日）</h3>
          {moodHistory.length === 0 ? (
            <div className="mood-empty">暂无互动记录</div>
          ) : (
            <>
              <div className="mood-chart-container">
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={buildMoodChartData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
                    <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#999' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#999' }} domain={[-30, 30]} />
                    <Tooltip
                      contentStyle={{
                        background: 'white',
                        border: 'none',
                        borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                      }}
                      formatter={(value) => [`${value > 0 ? '+' : ''}${value}`, '心情变化']}
                    />
                    <Line
                      type="monotone"
                      dataKey="moodChange"
                      stroke="#FF6B9D"
                      strokeWidth={2}
                      dot={{ fill: '#FF6B9D', strokeWidth: 2, r: 3 }}
                      activeDot={{ r: 5, fill: '#FF6B9D' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="mood-timeline">
                {moodHistory.slice().reverse().slice(0, 10).map((log, index) => {
                  const typeInfo = getInteractionTypeInfo(log.interactionType);
                  return (
                    <div key={log.id || index} className="mood-timeline-item">
                      <span className="mood-time">{dayjs(log.created_at).format('MM/DD HH:mm')}</span>
                      <span className="mood-type" style={{ background: `${typeInfo.color}20`, color: typeInfo.color }}>
                        {typeInfo.icon} {typeInfo.label}
                      </span>
                      <span className={`mood-change ${log.moodChange > 0 ? 'positive' : log.moodChange < 0 ? 'negative' : ''}`}>
                        {log.moodChange > 0 ? '+' : ''}{log.moodChange}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {showRenameModal && (
        <div className="modal-overlay" onClick={() => setShowRenameModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">修改昵称</h2>
              <button className="modal-close" onClick={() => setShowRenameModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">新昵称</label>
                <input
                  type="text"
                  className={`form-input ${nameError ? 'error' : ''}`}
                  placeholder="2-12个字符"
                  value={newName}
                  onChange={handleNameChange}
                  maxLength={12}
                />
                {nameError && <div className="error-text">{nameError}</div>}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowRenameModal(false)}>
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleConfirmRename}
                disabled={renaming || !newName || nameError}
              >
                {renaming ? '修改中...' : '确认修改'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PetDetail;