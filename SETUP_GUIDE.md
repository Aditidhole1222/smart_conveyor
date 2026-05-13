# Smart Conveyor Monitoring System - Complete Setup Guide

This guide covers the complete setup process for the Smart Conveyor Monitoring System project.

## Project Overview

The project consists of two main parts:
- **Frontend**: React + TypeScript (Vite) - Runs on `http://localhost:5173`
- **Backend**: Node.js + Express - Runs on `http://localhost:5000`
- **Database**: PostgreSQL

## Prerequisites

Make sure you have installed:
- **Node.js** >= 18.0.0 ([Download](https://nodejs.org/))
- **PostgreSQL** >= 12 ([Download](https://www.postgresql.org/download/))
- **npm** or **pnpm** (comes with Node.js)
- **Git** (optional, for version control)

## Step-by-Step Setup

### 1. Initial Project Setup

```bash
# Navigate to the project root
cd c:\Users\mohit\Documents\intrenship

# Install frontend dependencies
npm install

# Or use pnpm (faster alternative)
pnpm install
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install backend dependencies
npm install
# or
pnpm install

# Create environment file from template
cp .env.example .env

# Edit .env with your database credentials
# Windows users: You can open in VS Code
code .env
```

### 3. Database Setup

**Make sure PostgreSQL is running on your system**

```bash
# From the backend directory, initialize the database
npm run db:init

# This will:
# - Connect to PostgreSQL using credentials in .env
# - Create the database schema
# - Set up all required tables and relationships
```

**Troubleshooting Database Connection:**
- Verify PostgreSQL is running: `psql --version`
- Check connection string in `.env` file
- Default PostgreSQL port: 5432
- Default user: postgres

### 4. Environment Configuration

#### Backend `.env` file:
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_NAME=smart_conveyor

# CORS Configuration (allow frontend)
CORS_ORIGINS=http://localhost:5173

# JWT Configuration
JWT_SECRET=your_secret_key_change_in_production
JWT_EXPIRY=24h

# Simulation Service
SIMULATION_ENABLED=true
SIMULATION_INTERVAL=5000
```

### 5. Running the Application

#### Option A: Using VS Code Tasks

1. Open the project root in VS Code
2. Press `Ctrl+Shift+D` (or `Cmd+Shift+D` on Mac)
3. Select and run:
   - "Backend: Dev (Watch)" - Runs backend with auto-reload
   - "Frontend: Dev Server" - Runs frontend development server

#### Option B: Manual Terminal Commands

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev:watch
# or for production
npm start
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 6. Verify Installation

Once both services are running:

1. **Frontend**: Navigate to `http://localhost:5173`
2. **Backend API**: Navigate to `http://localhost:5000/health`
   - You should see: `{"status": "ok", "timestamp": "2024-05-13T..."}`

### 7. Initial Login

The system comes with a default admin user (you need to create it first):

```bash
# Register as admin first (requires POST request to /api/auth/register)
# Use Postman or curl:

curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123",
    "name": "Administrator",
    "email": "admin@example.com",
    "role": "Admin",
    "department": "Operations"
  }'

# Then login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "admin",
    "password": "admin123"
  }'
```

## Available Scripts

### Backend
- `npm start` - Production mode
- `npm run dev` - Development mode
- `npm run dev:watch` - Development with auto-reload (recommended)
- `npm run db:init` - Initialize database

### Frontend
- `npm run dev` - Development server
- `npm run build` - Production build
- `npm run preview` - Preview production build
- `npm run lint` - Run linter

## Project Structure

```
intrenship/
├── backend/
│   ├── src/
│   │   ├── app.js                    # Express app setup
│   │   ├── config/
│   │   │   ├── database.js           # DB connection
│   │   │   └── initDb.js             # DB initialization
│   │   ├── controllers/              # Route handlers
│   │   ├── middleware/               # Express middleware
│   │   ├── routes/                   # API routes
│   │   ├── services/                 # Business logic
│   │   └── utils/                    # Helper functions
│   ├── database/
│   │   └── schema.sql                # Database schema
│   ├── .env                          # Environment variables
│   ├── .env.example                  # Example .env
│   └── package.json
│
├── src/
│   ├── main.tsx                      # React entry point
│   ├── app/
│   │   ├── App.tsx                   # Main App component
│   │   ├── components/               # React components
│   │   ├── context/                  # React context
│   │   └── pages/                    # Page components
│   └── styles/                       # CSS & Tailwind styles
│
├── .vscode/
│   └── tasks.json                    # VS Code tasks
├── package.json
└── vite.config.ts
```

## Troubleshooting

### Backend won't start
- **Error**: "Cannot find module"
  - Solution: Run `npm install` in backend directory
  
- **Error**: "Port 5000 already in use"
  - Solution: Change PORT in `.env` or kill the process: `npx kill-port 5000`

- **Error**: "Database connection failed"
  - Solution: Check PostgreSQL is running and credentials in `.env` are correct

### Frontend won't load
- **Error**: "Module not found"
  - Solution: Run `npm install` in root directory
  
- **Error**: "Cannot connect to backend"
  - Solution: Ensure backend is running at `http://localhost:5000`

### CORS errors
- **Error**: "CORS policy: No 'Access-Control-Allow-Origin' header"
  - Solution: Add frontend URL to `CORS_ORIGINS` in backend `.env`

## Development Tips

1. **Use watch mode during development**: Both frontend and backend have watch modes for auto-reload
2. **Check logs**: Terminal output shows all API requests and errors
3. **Use browser DevTools**: For frontend debugging, use Chrome DevTools (F12)
4. **Use Postman**: For API testing, download [Postman](https://www.postman.com/)

## Deployment Notes

For production deployment:
1. Build frontend: `npm run build`
2. Set `NODE_ENV=production` on backend
3. Use a process manager like PM2 or Docker
4. Use a reverse proxy like Nginx
5. Enable HTTPS/SSL
6. Use environment variables for secrets

## Support

For more information:
- Backend README: `backend/README.md`
- Frontend components: `src/app/components/`
- Database schema: `backend/database/schema.sql`

## Next Steps

1. ✅ Install dependencies
2. ✅ Setup database
3. ✅ Run backend and frontend
4. ⬜ Create initial admin user
5. ⬜ Explore the application
6. ⬜ Start developing!

Happy coding! 🚀
