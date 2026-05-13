# Smart Conveyor Monitoring System - Backend API

Node.js/Express REST API backend for the Smart Conveyor Monitoring System.

## Features

- Express.js REST API
- Pure JavaScript (ES6 Modules)
- PostgreSQL database integration
- JWT authentication
- Role-based access control
- Rate limiting & security (Helmet, CORS)
- Request validation with express-validator
- Error handling middleware
- Simulation service for testing

## Prerequisites

- **Node.js** >= 18.0.0
- **PostgreSQL** >= 12
- **npm** or **pnpm** package manager

## Installation

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   # or
   pnpm install
   ```

2. **Setup environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   - Database credentials
   - JWT secret
   - CORS origins
   - Port and Node environment

3. **Initialize database:**
   ```bash
   npm run db:init
   ```
   This will run the schema.sql file to create necessary tables.

## Available Scripts

- **`npm run build`** - Initialize database with schema
- **`npm start`** - Run backend (production mode)
- **`npm run dev`** - Run backend with node (development mode)
- **`npm run dev:watch`** - Run backend with nodemon and auto-reload (development mode)
- **`npm run db:init`** - Initialize database with schema

## Project Structure

```
backend/
├── src/
│   ├── app.js                 # Express app setup
│   ├── config/
│   │   ├── database.js        # Database connection
│   │   └── initDb.js          # Database initialization
│   ├── controllers/           # Route handlers
│   ├── middleware/            # Express middleware
│   ├── routes/                # API route definitions
│   ├── services/              # Business logic
│   └── utils/                 # Utility functions
├── database/
│   └── schema.sql             # Database schema
├── package.json
└── .env                       # Environment variables (create from .env.example)
```

## API Routes

- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`
- **Conveyors**: `GET /api/conveyors`, `POST /api/conveyors`, etc.
- **Faults**: `GET /api/faults`, `POST /api/faults`, etc.
- **Maintenance**: `GET /api/maintenance`, `POST /api/maintenance`, etc.
- **Reports**: `GET /api/reports`
- **Health**: `GET /health`

## Development Workflow

1. Make sure PostgreSQL is running
2. Start the backend in watch mode:
   ```bash
   npm run dev:watch
   ```
3. Backend will be available at `http://localhost:5000`
4. Frontend typically runs at `http://localhost:5173` (check CORS_ORIGINS in .env)

## Production Deployment

1. Set environment variables:
   ```bash
   export NODE_ENV=production
   export PORT=5000
   export DB_HOST=<production-db-host>
   # ... set other required variables
   ```

2. Run the backend:
   ```bash
   npm start
   ```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | API server port | `5000` |
| `NODE_ENV` | Environment (development/production) | `development` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_PORT` | PostgreSQL port | `5432` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASSWORD` | PostgreSQL password | `your_password` |
| `DB_NAME` | PostgreSQL database name | `smart_conveyor` |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | `http://localhost:5173` |
| `JWT_SECRET` | Secret key for JWT signing | `your_secret_key` |
| `JWT_EXPIRY` | JWT expiration time | `24h` |
| `SIMULATION_ENABLED` | Enable simulation service | `true` |
| `SIMULATION_INTERVAL` | Simulation update interval (ms) | `5000` |

## Troubleshooting

### Database connection errors
- Ensure PostgreSQL is running
- Verify DB_HOST, DB_PORT, DB_USER, DB_PASSWORD in .env
- Check that the database exists

### Port already in use
- Change PORT in .env file
- Or kill the process: `npx kill-port 5000`

### Module not found errors
- Ensure all imports end with `.js` extension
- Check that Node.js version >= 18.0.0 is installed

## Security Notes

- Never commit `.env` file with real credentials
- Change JWT_SECRET in production
- Always use HTTPS in production
- Implement proper rate limiting for production
- Validate all user inputs

## License

Part of the Smart Conveyor Monitoring System project.

