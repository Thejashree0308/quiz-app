# Quiz App

A real-time quiz application with timer functionality and leaderboard.

## Features

### For Players:
- Join quiz using 5-digit code
- Enter player name before starting
- Take quiz with one question at a time
- Timer support (whole quiz or per question)
- Auto-submit when time runs out
- View leaderboard with rankings

### For Hosts:
- Create quiz with multiple questions
- Set timer type (whole quiz or per question)
- Set timer duration
- View participants joining in real-time
- Start quiz when ready
- End quiz and view results
- Real-time leaderboard

### Leaderboard:
- Ranked by points (descending)
- Tie-breaker by time taken (ascending)
- Highlights current player's row
- Shows rank, username, points, and time
- Real-time updates

## How to Run

### Backend:
```bash
cd backend
npm install
npm start
```

### Frontend:
```bash
cd frontend
npm install
npm run dev
```

## Usage Flow

1. **Host creates quiz**: Go to `/host`, create questions, set timer
2. **Host gets 5-digit code**: Share with participants
3. **Players join**: Go to `/join`, enter name and code
4. **Host starts quiz**: When all players joined
5. **Players take quiz**: One question at a time with timer
6. **Auto-submit**: When time runs out or quiz completed
7. **View leaderboard**: Rankings based on points and time

## API Endpoints

- `POST /api/quiz/save` - Save new quiz
- `GET /api/quiz/:code` - Get quiz details
- `POST /api/quiz/:code/join` - Join quiz
- `GET /api/quiz/:code/participants` - Get participants
- `POST /api/quiz/:code/start` - Start quiz
- `POST /api/quiz/:code/submit` - Submit answers
- `POST /api/quiz/:code/close` - Close quiz
- `GET /api/quiz/:code/leaderboard` - Get leaderboard