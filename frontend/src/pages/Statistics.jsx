import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { statsAPI } from '../api';
import { useToast } from '../components/Toast.jsx';
import './Statistics.css';

const Statistics = () => {
  const toast = useToast();
  const [summary, setSummary] = useState(null);
  const [weeklyData, setWeeklyData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [summaryRes, weeklyRes] = await Promise.all([
        statsAPI.getSummary(),
        statsAPI.getWeekly()
      ]);

      if (summaryRes.code === 200) {
        setSummary(summaryRes.data);
      }
      if (weeklyRes.code === 200) {
        setWeeklyData(weeklyRes.data);
      }
    } catch (err) {
      toast.error('获取统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  const statCards = summary ? [
    { label: '领养宠物数', value: summary.petCount, icon: '🐾', color: '#FF6B9D' },
    { label: '总互动次数', value: summary.totalInteractions, icon: '💝', color: '#FF9800' },
    { label: '今日互动', value: summary.todayInteractions, icon: '📅', color: '#4CAF50' },
    { label: '连续登录', value: `${summary.consecutiveLoginDays}天`, icon: '🔥', color: '#9C27B0' }
  ] : [];

  const formatChartData = (dailyData) => {
    if (!dailyData) return [];
    return dailyData.map(item => ({
      ...item,
      date: item.dayName,
      durationHours: (item.durationMinutes / 60).toFixed(1)
    }));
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
      <h1 className="page-title">📊 个人统计</h1>

      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card-big" style={{ borderColor: stat.color }}>
            <div className="stat-icon-big" style={{ background: `${stat.color}20`, color: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-content-big">
              <div className="stat-value-big" style={{ color: stat.color }}>{stat.value}</div>
              <div className="stat-label-big">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="chart-section">
        <div className="chart-card">
          <h3 className="chart-title">📈 近7日陪伴时长</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={formatChartData(weeklyData?.dailyData)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#999' }} />
                <YAxis tick={{ fontSize: 12, fill: '#999' }} unit="分" />
                <Tooltip
                  contentStyle={{
                    background: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                  }}
                  formatter={(value) => [`${value} 分钟`, '陪伴时长']}
                />
                <Bar
                  dataKey="durationMinutes"
                  fill="url(#colorGradient)"
                  radius={[8, 8, 0, 0]}
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF6B9D" />
                    <stop offset="100%" stopColor="#FF8E53" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {weeklyData && (
            <div className="chart-summary">
              <span>7天总陪伴：</span>
              <span className="highlight">
                {Math.floor(weeklyData.totalDuration / 60)}小时{weeklyData.totalDuration % 60}分钟
              </span>
            </div>
          )}
        </div>

        <div className="chart-card">
          <h3 className="chart-title">😊 近7日心情均值</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={formatChartData(weeklyData?.dailyData)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#999' }} />
                <YAxis tick={{ fontSize: 12, fill: '#999' }} domain={[0, 100]} unit="%" />
                <Tooltip
                  contentStyle={{
                    background: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                  }}
                  formatter={(value) => [`${value}%`, '心情均值']}
                />
                <Line
                  type="monotone"
                  dataKey="avgMood"
                  stroke="#4CAF50"
                  strokeWidth={3}
                  dot={{ fill: '#4CAF50', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#4CAF50' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          {weeklyData && (
            <div className="chart-summary">
              <span>7天平均心情：</span>
              <span className="highlight green">{weeklyData.avgMood}%</span>
            </div>
          )}
        </div>
      </div>

      {weeklyData && (
        <div className="detail-section">
          <h3 className="section-title">📋 每日详情</h3>
          <div className="detail-table-wrapper">
            <table className="detail-table">
              <thead>
                <tr>
                  <th>日期</th>
                  <th>互动次数</th>
                  <th>喂食</th>
                  <th>抚摸</th>
                  <th>陪伴时长</th>
                  <th>心情均值</th>
                </tr>
              </thead>
              <tbody>
                {weeklyData.dailyData.slice().reverse().map((item, index) => (
                  <tr key={index}>
                    <td>
                      <span className="date-cell">
                        {item.date}
                        <span className="date-sub">{item.date}</span>
                      </span>
                    </td>
                    <td>{item.interactionCount} 次</td>
                    <td>{item.feedCount} 次</td>
                    <td>{item.petCount} 次</td>
                    <td>{item.durationMinutes} 分钟</td>
                    <td>
                      <span className="mood-badge">{item.avgMood}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Statistics;
