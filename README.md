# Mini Social Post App

A simple full-stack social feed app built with React, Node.js, Express, and MongoDB.

## Live Demo
- Frontend: `http://localhost:5173` (deploy link coming soon)
- Backend: `http://localhost:5001` (deploy link coming soon)

## Screenshot
![App Screenshot](./screenshot.png)

## Features
- Signup and Login with JWT authentication
- Create posts with text, image upload, or image URL
- Public feed with search, filters, and pagination
- Like and comment on posts (saves usernames)

## Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# add your MONGO_URI and JWT_SECRET in .env
npm start
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
# 3W-Mini-Social-Post-App
