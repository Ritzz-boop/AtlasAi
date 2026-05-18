# TravelJournal — Full-Stack Monorepo

A travel journaling app with React + Vite frontend and Node/Express + MongoDB backend.

## Structure

```
traveljournal-app/
├── frontend/     # React + Vite + Tailwind + JWT auth
└── backend/      # Express + MongoDB + Mongoose
```

## Setup

### 1. Install dependencies

```bash
npm install
```

This installs root, frontend, and backend packages.

### 2. Environment variables

**Backend** — copy `backend/.env.example` to `backend/.env`:

```
PORT=5001
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
SERPER_API_KEY=...
OPENROUTER_API_KEY=...
FRONTEND_URL=http://localhost:5173
```

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:5001
```

### 3. Seed sample posts (optional)

```bash
npm run seed --prefix backend
```

### 4. Run development

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5001

## API Routes

| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register (name, email, password) |
| POST | `/api/auth/login` | Login → returns JWT |
| GET | `/api/auth/me` | Current user (auth) |
| GET | `/api/posts` | Paginated posts (`?page=1&limit=6&search=`) |
| POST | `/api/posts` | Create post (auth) |
| POST | `/api/users/save-post` | Save post (auth) |
| GET | `/api/users/saved-posts` | List saved posts (auth) |
| DELETE | `/api/users/save-post/:id` | Remove saved post (auth) |
| GET | `/api/explore?q=` | Google Serper places search |
| POST | `/api/chat` | OpenRouter travel AI chat (auth) |

## Features

- JWT authentication (register / login / protected routes)
- MongoDB posts with infinite scroll on Home
- Create travel posts with images, tags, and categories
- User-specific saved/bookmarked posts
- Explore page with Google Serper API
- AI travel chatbot via OpenRouter (Llama 3.1 8B free)
