import React from 'react';
import dayjs from 'dayjs';
import './PetCard.css';

const PetCard = ({ pet, onClick, showActions = false, onFeed, onPet, onRename, onSetDisplay, feedCooldown }) => {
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

  return (
    <div className={`pet-card ${pet.isDisplay ? 'featured' : ''}`} onClick={onClick}>
      {pet.isDisplay && <div className="featured-badge">⭐ 展示宠物</div>}
      
      <div className="pet-avatar">
        <span className="pet-emoji">{getBreedEmoji(pet.breedType)}</span>
      </div>

      <div className="pet-info">
        <div className="pet-header">
          <h3 className="pet-name">{pet.name}</h3>
          <span className="pet-level">Lv.{pet.level}</span>
        </div>
        <p className="pet-breed">{pet.breed}</p>
      </div>

      <div className="pet-stats">
        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">心情</span>
            <span className="stat-value">{pet.mood}% {getMoodEmoji(pet.mood)}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill progress-mood" style={{ width: `${pet.mood}%` }}></div>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">饱腹</span>
            <span className="stat-value">{pet.hunger}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill progress-hunger" style={{ width: `${pet.hunger}%` }}></div>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">精力</span>
            <span className="stat-value">{pet.energy}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill progress-energy" style={{ width: `${pet.energy}%` }}></div>
          </div>
        </div>

        <div className="stat-item">
          <div className="stat-header">
            <span className="stat-label">经验</span>
            <span className="stat-value">{pet.exp}/{pet.level * 100}</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill progress-exp" style={{ width: `${(pet.exp / (pet.level * 100)) * 100}%` }}></div>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="pet-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className="action-btn feed-btn"
            onClick={onFeed}
            disabled={feedCooldown > 0}
          >
            🍖 {feedCooldown > 0 ? `${feedCooldown}分` : '喂食'}
          </button>
          <button className="action-btn pet-btn" onClick={onPet}>
            🤚 抚摸
          </button>
          <button className="action-btn rename-btn" onClick={onRename}>
            ✏️ 改名
          </button>
          {!pet.isDisplay && (
            <button className="action-btn display-btn" onClick={onSetDisplay}>
              ⭐ 展示
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default PetCard;
