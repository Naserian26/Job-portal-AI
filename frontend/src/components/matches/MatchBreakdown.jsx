// frontend/src/components/matches/MatchBreakdown.jsx
import React from 'react';
import { ProgressBar } from 'react-bootstrap';
import MatchRadarChart from './MatchRadarChart';
import './MatchBreakdown.css';

const MatchBreakdown = ({ match, explanations }) => {
  const { breakdown, overall_score, semantic_bonus } = match;
  
  // Category details for display
  const categoryDetails = {
    skills: {
      label: 'Skills Match',
      icon: '💼',
      description: 'Alignment of your skills with job requirements'
    },
    experience: {
      label: 'Experience',
      icon: '📊',
      description: 'Years of relevant experience'
    },
    education: {
      label: 'Education',
      icon: '🎓',
      description: 'Educational qualifications'
    },
    location: {
      label: 'Location',
      icon: '📍',
      description: 'Geographic compatibility'
    },
    behavior: {
      label: 'Behavioral Signals',
      icon: '📈',
      description: 'Based on your platform activity'
    },
    recency: {
      label: 'Recency',
      icon: '🕐',
      description: 'Recent activity and job freshness'
    }
  };

  // Get progress bar variant based on score
  getProgressBarVariant = (score) => {
    if (score >= 80) return 'success';
    if (score >= 60) return 'warning';
    return 'danger';
  };

  return (
    <div className="match-breakdown">
      <div className="breakdown-header">
        <h4>Match Analysis</h4>
        <div className="overall-score-display">
          <span className="score-value">{overall_score}%</span>
          <span className="score-label">Overall Match</span>
        </div>
      </div>

      {/* Radar Chart */}
      <div className="chart-section">
        <MatchRadarChart breakdown={breakdown} overallScore={overall_score} />
      </div>

      {/* Detailed Breakdown */}
      <div className="detailed-breakdown">
        <h5>Detailed Breakdown</h5>
        {Object.entries(breakdown).map(([key, value]) => {
          const category = categoryDetails[key];
          return (
            <div key={key} className="breakdown-item">
              <div className="breakdown-item-header">
                <span className="category-icon">{category.icon}</span>
                <div className="category-info">
                  <span className="category-label">{category.label}</span>
                  <span className="category-description">{category.description}</span>
                </div>
                <span className="category-score">{value}%</span>
              </div>
              <ProgressBar
                now={value}
                variant={getProgressBarVariant(value)}
                className="breakdown-progress"
              />
            </div>
          );
        })}
        
        {/* Semantic Bonus */}
        {semantic_bonus > 0 && (
          <div className="semantic-bonus">
            <div className="bonus-header">
              <span className="bonus-icon">✨</span>
              <span className="bonus-label">Semantic Bonus</span>
              <span className="bonus-score">+{semantic_bonus}%</span>
            </div>
            <small className="bonus-description">
              Additional points for semantic similarity between your profile and job description
            </small>
          </div>
        )}
      </div>

      {/* Explanations */}
      {explanations && explanations.length > 0 && (
        <div className="explanations-section">
          <h5>Key Insights</h5>
          <ul className="explanations-list">
            {explanations.map((explanation, index) => (
              <li key={index} className="explanation-item">
                {explanation}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default MatchBreakdown;