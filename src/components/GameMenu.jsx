import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { game_DATA, CATEGORIES } from '../data/gamedetail';
import './styles/GameMenu.css';

export default function GameMenu() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Filter games based on search term and selected category
  const filteredGames = game_DATA.filter((game) => {
    const matchesSearch = game.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          game.desc.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || game.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <main className="arcade-page">
      <div className="arcade-shell">
        <header className="arcade-header">
          <div>
            <p className="eyebrow">IELTS games</p>
            <h1>Game <span>Center</span></h1>
            <p className="arcade-subtitle">Learn IELTS through fun and engaging challenges.</p>
          </div>
          <div className="game-count">
            <strong>{game_DATA.length}</strong>
            <span>Challenges</span>
          </div>
        </header>

        <section className="arcade-toolbar" aria-label="Search and filter games">
          <label className="search-field">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search games..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </label>
          <div className="category-list">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={selectedCategory === cat.id ? 'category-button active' : 'category-button'}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </section>

        {filteredGames.length > 0 ? (
          <div className="game-grid">
            {filteredGames.map((game) => (
              <div
                key={game.id}
                onClick={() => navigate(`/games/${game.id}/detail`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') navigate(`/games/${game.id}/detail`);
                }}
                role="button"
                tabIndex={0}
                className="game-card"
              >
                {game.tag && (
                  <span className={`game-tag ${game.tagColor}`}>
                    {game.tag}
                  </span>
                )}
                <div className="card-thumbnail">
                  <span className="game-emoji">{game.icon}</span>
                </div>
                <div className="card-info">
                  <span className="card-category">{game.category}</span>
                  <h2>{game.title}</h2>
                  <p>{game.desc.replace(/•/g, '').split('goal:')[0].trim()}</p>
                  <span className="play-hint">View instructions <span aria-hidden="true">→</span></span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">⌕</span>
            <h2>No games found</h2>
            <p>Try a different search term or select a different skill category.</p>
          </div>
        )}
      </div>
    </main>
  );
}
