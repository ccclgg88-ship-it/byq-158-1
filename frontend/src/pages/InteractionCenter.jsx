import React, { useState, useEffect } from 'react';
import dayjs from 'dayjs';
import { interactionAPI } from '../api';
import { useToast } from '../components/Toast.jsx';
import './InteractionCenter.css';

const InteractionCenter = () => {
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  useEffect(() => {
    fetchLogs();
  }, [page, selectedDate, selectedType]);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        pageSize
      };
      if (selectedDate) {
        params.date = selectedDate;
      }
      if (selectedType && selectedType !== 'all') {
        params.type = selectedType;
      }

      const res = await interactionAPI.getLogs(params);
      if (res.code === 200) {
        setLogs(res.data.list);
        setTotal(res.data.total);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      toast.error('获取互动记录失败');
    } finally {
      setLoading(false);
    }
  };

  const getTypeInfo = (type) => {
    const types = {
      adopt: { label: '领养', icon: '🎉', color: '#9C27B0' },
      feed: { label: '喂食', icon: '🍖', color: '#FF9800' },
      pet: { label: '抚摸', icon: '🤚', color: '#4CAF50' },
      rename: { label: '改名', icon: '✏️', color: '#2196F3' },
      levelup: { label: '升级', icon: '⬆️', color: '#E91E63' }
    };
    return types[type] || { label: type, icon: '📌', color: '#999' };
  };

  const formatDate = (dateStr) => {
    return dayjs(dateStr).format('MM月DD日 HH:mm');
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    setPage(1);
  };

  const handleTypeChange = (e) => {
    setSelectedType(e.target.value);
    setPage(1);
  };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (page < totalPages) {
      setPage(page + 1);
    }
  };

  const groupedLogs = logs.reduce((groups, log) => {
    const dateKey = dayjs(log.created_at).format('YYYY-MM-DD');
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(log);
    return groups;
  }, {});

  return (
    <div className="container">
      <h1 className="page-title">💝 互动中心</h1>

      <div className="filter-bar">
        <div className="filter-item">
          <label className="filter-label">日期筛选</label>
          <input
            type="date"
            className="filter-input"
            value={selectedDate}
            onChange={handleDateChange}
          />
          {selectedDate && (
            <button className="clear-filter" onClick={() => setSelectedDate('')}>
              清除
            </button>
          )}
        </div>

        <div className="filter-item">
          <label className="filter-label">类型筛选</label>
          <select
            className="filter-select"
            value={selectedType}
            onChange={handleTypeChange}
          >
            <option value="all">全部</option>
            <option value="adopt">领养</option>
            <option value="feed">喂食</option>
            <option value="pet">抚摸</option>
            <option value="rename">改名</option>
            <option value="levelup">升级</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">加载中...</div>
      ) : logs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <p className="empty-state-text">暂无互动记录</p>
        </div>
      ) : (
        <>
          <div className="timeline">
            {Object.keys(groupedLogs).sort().reverse().map(dateKey => (
              <div key={dateKey} className="timeline-day">
                <div className="timeline-date">
                  {dayjs(dateKey).format('YYYY年MM月DD日')}
                </div>

                <div className="timeline-list">
                  {groupedLogs[dateKey].map(log => {
                    const typeInfo = getTypeInfo(log.interactionType);
                    return (
                      <div key={log.id} className="timeline-item">
                        <div
                          className="timeline-dot"
                          style={{ background: typeInfo.color }}
                        >
                          {typeInfo.icon}
                        </div>
                        <div className="timeline-content">
                          <div className="timeline-header">
                            <span
                              className="timeline-type"
                              style={{ background: `${typeInfo.color}20`, color: typeInfo.color }}
                            >
                              {typeInfo.label}
                            </span>
                            <span className="timeline-time">
                              {dayjs(log.created_at).format('HH:mm')}
                            </span>
                          </div>
                          <p className="timeline-desc">{log.description}</p>
                          <div className="timeline-stats">
                            {log.moodChange !== 0 && (
                              <span className={`stat-change ${log.moodChange > 0 ? 'positive' : 'negative'}`}>
                                心情 {log.moodChange > 0 ? '+' : ''}{log.moodChange}
                              </span>
                            )}
                            {log.hungerChange !== 0 && (
                              <span className={`stat-change ${log.hungerChange > 0 ? 'positive' : 'negative'}`}>
                                饱腹 {log.hungerChange > 0 ? '+' : ''}{log.hungerChange}
                              </span>
                            )}
                            {log.energyChange !== 0 && (
                              <span className={`stat-change ${log.energyChange > 0 ? 'positive' : 'negative'}`}>
                                精力 {log.energyChange > 0 ? '+' : ''}{log.energyChange}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                onClick={handlePrevPage}
                disabled={page === 1}
              >
                上一页
              </button>
              <span className="page-info">
                第 {page} / {totalPages} 页，共 {total} 条
              </span>
              <button
                className="page-btn"
                onClick={handleNextPage}
                disabled={page === totalPages}
              >
                下一页
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default InteractionCenter;
