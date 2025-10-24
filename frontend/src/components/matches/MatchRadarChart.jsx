// frontend/src/components/matches/MatchRadarChart.jsx
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import './MatchRadarChart.css';

const MatchRadarChart = ({ breakdown, overallScore }) => {
  // Transform breakdown data for radar chart
  const data = [
    {
      category: 'Skills',
      score: breakdown.skills || 0,
      fullMark: 100,
    },
    {
      category: 'Experience',
      score: breakdown.experience || 0,
      fullMark: 100,
    },
    {
      category: 'Education',
      score: breakdown.education || 0,
      fullMark: 100,
    },
    {
      category: 'Location',
      score: breakdown.location || 0,
      fullMark: 100,
    },
    {
      category: 'Behavior',
      score: breakdown.behavior || 0,
      fullMark: 100,
    },
    {
      category: 'Recency',
      score: breakdown.recency || 0,
      fullMark: 100,
    },
  ];

  // Custom tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{payload[0].payload.category}</p>
          <p className="tooltip-value">{`${payload[0].value}%`}</p>
        </div>
      );
    }
    return null;
  };

  // Determine score color
  const getScoreColor = (score) => {
    if (score >= 80) return '#28a745'; // Green
    if (score >= 60) return '#ffc107'; // Yellow
    return '#dc3545'; // Red
  };

  return (
    <div className="match-radar-chart">
      <div className="chart-header">
        <h3>Match Breakdown</h3>
        <div className="overall-score" style={{ color: getScoreColor(overallScore) }}>
          {overallScore}% Match
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <RadarChart data={data}>
          <PolarGrid 
            gridType="polygon" 
            radialLines={true}
            stroke="#e0e0e0"
          />
          <PolarAngleAxis 
            dataKey="category" 
            tick={{ fill: '#666', fontSize: 12 }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, 100]}
            tick={{ fill: '#666', fontSize: 10 }}
            tickCount={6}
          />
          <Radar
            name="Match Score"
            dataKey="score"
            stroke="#007bff"
            fill="#007bff"
            fillOpacity={0.6}
            strokeWidth={2}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
      
      <div className="chart-legend">
        <div className="legend-item">
          <div className="legend-color" style={{ backgroundColor: '#007bff' }}></div>
          <span>Your Match Score</span>
        </div>
      </div>
    </div>
  );
};

export default MatchRadarChart;