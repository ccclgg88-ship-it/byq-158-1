import React, { useState, useEffect } from 'react';
import { petAPI } from '../api';
import { useToast } from '../components/Toast.jsx';
import './PetHall.css';

const PetHall = () => {
  const toast = useToast();
  const [breeds, setBreeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBreed, setSelectedBreed] = useState(null);
  const [showAdoptModal, setShowAdoptModal] = useState(false);
  const [petName, setPetName] = useState('');
  const [nameError, setNameError] = useState('');
  const [adopting, setAdopting] = useState(false);
  const [maxPets, setMaxPets] = useState(3);

  useEffect(() => {
    fetchBreeds();
  }, []);

  const fetchBreeds = async () => {
    try {
      const res = await petAPI.getBreeds();
      if (res.code === 200) {
        setBreeds(res.data.breeds);
        setMaxPets(res.data.maxPetsPerUser);
      }
    } catch (err) {
      toast.error('获取品种列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleAdopt = (breed) => {
    setSelectedBreed(breed);
    setPetName('');
    setNameError('');
    setShowAdoptModal(true);
  };

  const validateName = (name) => {
    if (!name || name.trim().length < 2) {
      return '昵称至少2个字符';
    }
    if (name.length > 12) {
      return '昵称最多12个字符';
    }
    if (/[<>&'";]/.test(name)) {
      return '昵称包含非法字符';
    }
    return '';
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    setPetName(value);
    if (value) {
      setNameError(validateName(value));
    } else {
      setNameError('');
    }
  };

  const handleConfirmAdopt = async () => {
    const error = validateName(petName);
    if (error) {
      setNameError(error);
      return;
    }

    setAdopting(true);
    try {
      const res = await petAPI.adopt({
        breedName: selectedBreed.name,
        name: petName.trim()
      });
      if (res.code === 200) {
        toast.success(`成功领养了${petName}！`);
        setShowAdoptModal(false);
      } else {
        toast.error(res.message || '领养失败');
      }
    } catch (err) {
      toast.error(err.message || '领养失败');
    } finally {
      setAdopting(false);
    }
  };

  const getTypeLabel = (type) => {
    const labels = {
      cat: '猫咪',
      dog: '狗狗',
      pig: '猪猪',
      rabbit: '兔兔',
      hamster: '仓鼠',
      panda: '熊猫'
    };
    return labels[type] || type;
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
      <h1 className="page-title">🏠 宠物大厅</h1>
      <p className="hall-subtitle">选择一只心仪的小伙伴带回家吧～ 最多可领养 {maxPets} 只</p>

      <div className="breeds-grid">
        {breeds.map((breed, index) => (
          <div key={index} className="breed-card">
            <div
              className="breed-avatar"
              style={{ background: `linear-gradient(135deg, ${breed.color}20 0%, ${breed.color}40 100%)` }}
            >
              <span className="breed-emoji">{breed.emoji}</span>
            </div>

            <div className="breed-info">
              <div className="breed-header">
                <h3 className="breed-name">{breed.name}</h3>
                <span className="breed-type">{getTypeLabel(breed.type)}</span>
              </div>
              <p className="breed-personality">性格：{breed.personality}</p>
              <p className="breed-desc">{breed.description}</p>
            </div>

            <div className="breed-stats">
              <div className="mini-stat">
                <span className="mini-stat-label">初始心情</span>
                <span className="mini-stat-value">{breed.baseMood}</span>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-label">初始饱腹</span>
                <span className="mini-stat-value">{breed.baseHunger}</span>
              </div>
              <div className="mini-stat">
                <span className="mini-stat-label">初始精力</span>
                <span className="mini-stat-value">{breed.baseEnergy}</span>
              </div>
            </div>

            <button
              className="btn btn-primary adopt-btn"
              onClick={() => handleAdopt(breed)}
            >
              🎀 领养
            </button>
          </div>
        ))}
      </div>

      {showAdoptModal && (
        <div className="modal-overlay" onClick={() => setShowAdoptModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">领养 {selectedBreed?.name}</h2>
              <button className="modal-close" onClick={() => setShowAdoptModal(false)}>✕</button>
            </div>

            <div className="modal-body">
              <div className="adopt-preview">
                <div
                  className="preview-avatar"
                  style={{ background: `linear-gradient(135deg, ${selectedBreed?.color}20 0%, ${selectedBreed?.color}40 100%)` }}
                >
                  <span className="preview-emoji">{selectedBreed?.emoji}</span>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">给它取个名字吧</label>
                <input
                  type="text"
                  className={`form-input ${nameError ? 'error' : ''}`}
                  placeholder="2-12个字符"
                  value={petName}
                  onChange={handleNameChange}
                  maxLength={12}
                />
                {nameError && <div className="error-text">{nameError}</div>}
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setShowAdoptModal(false)}
              >
                取消
              </button>
              <button
                className="btn btn-primary"
                onClick={handleConfirmAdopt}
                disabled={adopting || !petName || nameError}
              >
                {adopting ? '领养中...' : '确认领养'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PetHall;
