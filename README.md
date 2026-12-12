# IELTS Engine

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
- **Backend:** Node.js, FastAPI/Flask
- **Database & Auth:** Firebase Auth
- **Storage & Media:** Firebase Firestore (for listening audio files, avatar images)
- **CI/CD:** Git, Docker, Cloudflare Tunnel

## Getting Started

### Prerequisites
- Node.js >= v18
- Git

### Installation
```bash
# 1. Clone the repository
git clone https://github.com/hoanganhdinh/IeltsWeb

# 2. Navigate to the project folder
cd IeltsWeb

# 3. Install dependencies
npm install

# 4. Configure environment variables
cp .env.example .env

# 5. Run the development server
npm run dev:full
```

### Password reset

The login page sends password reset emails through Firebase Authentication. The default Firebase email action page can reset the password directly. To use the app's `/reset-password` page, configure the Password reset email action URL in Firebase Console to `https://your-domain/reset-password` and add the domain to Firebase Authentication's authorized domains.

## Usage
Provide basic usage instructions, code examples, or screenshots/GIFs of the app in action.

## Project Structure
```text
IeltsWeb/
├── public/                  # Public assets and shared icons
├── server/                  # Node.js backend and speaking services
│   ├── index.js
│   └── speaking.js
├── src/
│   ├── assets/              # Images and other application assets
│   ├── components/          # Shared UI components and route guards
│   ├── context/             # Authentication, database, and history contexts
│   ├── data/                # Game and writing-topic data
│   ├── games/               # IELTS mini-games and game data
│   ├── layouts/             # Admin and user page layouts
│   ├── pages/               # Landing, authentication, user, and admin pages
│   ├── routes/              # Application route configuration
│   ├── services/            # API and service-layer logic
│   ├── utils/               # Shared utility functions
│   ├── App.jsx              # Root React component
│   ├── firebase.jsx         # Firebase configuration
│   ├── index.css            # Global styles
│   └── main.jsx             # Application entry point
├── docs/                    # Project documentation
├── uploads/                 # Uploaded application files
├── .env.example             # Environment variable template
├── index.html               # Vite HTML entry point
├── package.json              # Dependencies and npm scripts
├── tailwind.config.js       # Tailwind CSS configuration
└── vite.config.js           # Vite configuration
```

## Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com).

## License
Distributed under the **MIT License**. See `LICENSE` for more information.

## Contact
- **Developer:** DINH NGUYEN HOANG ANH
- **GitHub:** [@hoanganhdinh](https://github.com/hoanganhdinh)
- **Email:** dinhnguyenhoanganh1704@gmail.com

© 2026 Dinh Nguyen Hoang Anh. All rights reserved.
