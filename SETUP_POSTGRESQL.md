# Setup Instructions - PostgreSQL Integration

## Step 1: Initialize the Database ✅
Run this command to create all tables:
```bash
cd backend
node init-db.js
```

## Step 2: Start the Backend Server ✅
```bash
npm run dev
```
(or `npm start` for production)

Server will run on: **http://localhost:5000**

## Step 3: Start the Frontend ✅
```bash
cd frontend
npm run dev
```

## Step 4: Verify Connection

1. **Create an account** on the frontend
2. **Check pgAdmin** to see your user data:
   - Open pgAdmin
   - Navigate to: Servers → PostgreSQL → Databases → srp → Schemas → public → Tables → users
   - Right-click on "users" table → "View/Edit Data" → "All Rows"

## What Changed? 📝

### Frontend Changes:
- ✅ Login.jsx now uses backend API instead of LocalDB
- ✅ Added registration fields: age, gender, height, weight
- ✅ All user data saves to PostgreSQL automatically

### Backend Files:
- ✅ db.js - PostgreSQL connection (already configured)
- ✅ server.js - API endpoints for login/register (already set up)
- ✅ schema.sql - Database tables structure
- ✅ .env - JWT secret configuration
- ✅ init-db.js - NEW: Database initialization script

## API Endpoints 🔌

### Register User
```
POST http://localhost:5000/api/register
Body: {
  name: "string",
  email: "string",
  password: "string",
  age: number,
  gender: "string",
  height: number,
  weight: number
}
```

### Login User
```
POST http://localhost:5000/api/login
Body: {
  email: "string",
  password: "string"
}
```

## Troubleshooting 🔧

### Issue: "Cannot POST /api/register"
- ✅ Make sure backend is running on port 5000
- ✅ Check if server.js has no errors

### Issue: "Connection Error" in backend
- ✅ PostgreSQL must be running
- ✅ Check db.js credentials match your PostgreSQL setup

### Issue: No data in pgAdmin
- ✅ Run `node init-db.js` first
- ✅ Refresh pgAdmin browser page
- ✅ Check if the registration was successful (check browser console)

## Notes 📌

- All user data is now stored in PostgreSQL
- LocalDB is no longer used - data won't be saved to localStorage
- The "Remember Me" feature still works with sessionStorage
- Make sure to change JWT_SECRET in .env for production use
