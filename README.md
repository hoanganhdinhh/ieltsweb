# Ielts Engine

An interactive web application designed to help learners prepare for the IELTS exam through engaging mini-games.

## Key Features
- **Gamified Vocabulary & Grammar:** Flashcard battles, word-matching puzzles, and timed quizzes tailored to IELTS Band 5.0–8.5+.
- **Skill-Based Mini-Games:**
  - *Listening Sprint:* Audio-based fill-in-the-blank and speed comprehension challenges.
  - *Reading Escape:* Timed skimming and scanning puzzles based on academic passages.
  - *Speaking & Writing Prompts:* Daily prompt roulette with instant rubric checklists and sample answers.
- **Progression & Rewards System:** Earn XP, maintain daily streaks, unlock badges, and climb weekly leaderboards.
- **Personalized Dashboard:** Track accuracy rates across all four IELTS skills (Listening, Reading, Writing, Speaking) and review weak areas.

## Tech Stack
- **Frontend:** React, Tailwind CSS
- **Backend:** Node.js, FastAPI
- **Database & Auth:** Firebase Auth
- **Storage & Media:** Firebase Firestore (for listening audio files)

## Getting Started

### Prerequisites
- Node.js >= v18
- Git

### Installation
```bash
# 1. Clone the repository
git clone https://github.com

# 2. Navigate to the project folder
cd ielts-quest

# 3. Install dependencies
npm install

# 4. Configure environment variables
cp .env.example .env

# 5. Run the development server
npm run dev
```

## Usage
Provide basic usage instructions, code examples, or screenshots/GIFs of the app in action.

## Project Structure
```text
ielts-quest/
├── public/              # Static assets, audio clips, and game icons
├── src/
│   ├── components/      # Reusable UI and game components
│   ├── pages/           # App routes (Dashboard, Games, Leaderboard, Profile)
│   ├── services/        # API calls and scoring logic
│   └── utils/           # Helper functions and IELTS band calculators
├── .env.example
└── package.json
```

## Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com).

## License
Distributed under the **MIT License**. See `LICENSE` for more information.

## Contact
- **Developer:** DINH NGUYEN HOANG ANH
- **GitHub:** [@username](https://github.com)
- **Email:** dinhnguyenhoanganh1704@gmail.com