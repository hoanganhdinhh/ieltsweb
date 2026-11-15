import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { game_DATA } from '../data/gamedetail';
import './styles/GameDetail.css';

export default function GameDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const game = game_DATA.find((g) => g.id === parseInt(id));
  const [howToPlay, objective] = game?.desc.split(/•\s*Goal:\s*/i) || [];

  if (!game) {
    return (
      <div className="game-detail-page">
        <div className="detail-empty">
          <span className="text-4xl block mb-3">⚠</span>
          <h2 className="text-lg font-bold text-red-400 mb-2">Game not found!</h2>
          <button onClick={() => navigate('/games')} className="mt-4 px-5 py-2 text-xs font-semibold bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-colors">
            Back to game Center
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="game-detail-page">
      <div className="detail-shell">
        <button className="back-link" onClick={() => navigate('/games')}>← Back to game Center</button>
        <div className="detail-content">
          <div className="detail-visual">
            <span>{game.icon}</span>
            <small>game #{String(game.id).padStart(2, '0')}</small>
          </div>
          <div className="detail-copy">
            <div className="detail-heading">
              <span className="detail-category">IELTS {game.category}</span>
              {game.tag && <span className={`detail-tag ${game.tagColor}`}>{game.tag}</span>}
            </div>
            <h1>{game.title}</h1>
            <div className="detail-instructions">
              <div className="instruction-block">
                <span className="instruction-icon">🎯</span>
                <div>
                  <h2>How to Play</h2>
                  <p>{howToPlay?.replace(/^•\s*How to play:\s*/i, '').trim() || 'Complete the challenge to earn points and improve your IELTS skills.'}</p>
                </div>
              </div>
              {objective && (
                <div className="instruction-block">
                  <span className="instruction-icon">💡</span>
                  <div>
                    <h2>Objective</h2>
                    <p>{objective.trim()}</p>
                  </div>
                </div>
              )}
            </div>
            <div className="detail-meta">
              <span>⏱ 5-10 minutes</span>
              <span>✦ Learn IELTS</span>
              <span>↗ Has scoring</span>
            </div>
            <div className="detail-actions">
              <button className="start-button" onClick={() => navigate(`/games/${game.id}`)}>
                Start game
              </button>
              <button className="secondary-button" onClick={() => navigate('/games')}>Back</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
