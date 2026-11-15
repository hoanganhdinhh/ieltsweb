import React from 'react';
import './GameMenu.css';

const game_DATA = [
  { id: 1, title: 'game 1', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },
  { id: 2, title: 'game 2', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },
  { id: 3, title: 'game 3', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },
  { id: 4, title: 'game 4', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },
  { id: 5, title: 'game 5', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },
  { id: 6, title: 'game 6', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },
  { id: 7, title: 'game 7', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },
  { id: 8, title: 'game 8', icon: '🕹', desc: 'Phieu save hanh dong', tag: 'Hot', tagColor: '#ff4a5a' },


];

export default function GameMenu() {
  return (
    <div className="menu-page">
      <h1 className="menu-title">🎮 game Center</h1>
      <div className="menu-grid">
        {game_DATA.map((game) => (
          <div key={game.id} className="game-card">
            {game.tag && (
              <span className="game-tag" style={{ backgroundColor: game.tagColor }}>
                {game.tag}
              </span>
            )}
            <div className="game-thumbnail">{game.icon}</div>
            <div className="game-info">
              <div className="game-title">{game.title}</div>
              <div className="game-desc">{game.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
