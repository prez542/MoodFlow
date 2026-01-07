# MoodFlow - Emotion Media Agent

An AI-powered media recommendation agent that suggests videos, podcasts, and music based on your emotions. Built with React, TypeScript, Tailwind CSS, Framer Motion, and a Python FastAPI backend using Google Gemini with TOON (Token-Oriented Object Notation) format.

## Features

- **Dual Emotion Input**: Express your feelings through free-form text or a visual mood picker
- **AI-Powered Analysis**: Uses Google Gemini to understand and analyze your emotional state
- **Multi-Platform Recommendations**: Get curated content from YouTube and Spotify
- **Month-wise Analytics**: Track your emotional patterns over time with beautiful charts
- **Favorites System**: Save and organize your favorite recommendations
- **History Tracking**: Review your past emotion entries and recommendations

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS for styling
- Framer Motion for animations
- Recharts for analytics visualizations
- Lucide React for icons

### Backend
- Python 3.11+ with FastAPI
- Google Generative AI (Gemini)
- SQLAlchemy with SQLite
- YouTube Data API v3
- Spotify Web API
- TOON (Token-Oriented Object Notation) for LLM communication

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Python 3.11+
- API Keys:
  - Google Gemini API Key
  - YouTube Data API Key
  - Spotify Client ID and Secret

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file (copy from `env.example.txt`):
   ```
   GEMINI_API_KEY=your_gemini_api_key
   YOUTUBE_API_KEY=your_youtube_api_key
   SPOTIFY_CLIENT_ID=your_spotify_client_id
   SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
   ```

5. Run the server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:5173 in your browser

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/emotions/analyze` | Analyze emotion from text/mood |
| GET | `/api/emotions/moods` | Get available mood options |
| GET | `/api/recommendations/{id}` | Get media recommendations |
| POST | `/api/recommendations/quick` | Quick recommendations by mood |
| GET | `/api/favorites` | List favorites |
| POST | `/api/favorites` | Add to favorites |
| DELETE | `/api/favorites/{id}` | Remove from favorites |
| GET | `/api/analytics/monthly` | Get monthly emotion data |
| GET | `/api/analytics/heatmap` | Get daily emotion heatmap |
| GET | `/api/analytics/history` | Get emotion history |

## TOON Format

TOON (Token-Oriented Object Notation) is used for efficient LLM communication:

```
@emotion{
  primary: "relaxed"
  intensity: 0.7
  secondary: ["calm", "peaceful"]
  context: "evening_wind_down"
}
@recommend{
  media_types: ["music", "podcast"]
  mood_keywords: ["chill", "ambient"]
  energy_level: "low"
}
```

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI entry point
│   │   ├── agent.py          # Gemini emotion agent
│   │   ├── toon.py           # TOON serializer
│   │   ├── models.py         # Database models
│   │   ├── database.py       # DB configuration
│   │   ├── routers/          # API routes
│   │   └── services/         # External API integrations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── hooks/            # Custom hooks
│   │   ├── services/         # API client
│   │   ├── types/            # TypeScript types
│   │   └── App.tsx           # Main app
│   └── package.json
└── README.md
```

## License

MIT

