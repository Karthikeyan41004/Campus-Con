# Campus Exchange Application

A full-stack, college-based marketplace platform allowing verified students to buy, sell, and exchange items safely within their campus.

## Table of Contents
- [Features](#features)
- [Technologies](#technologies)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)

## Features
- **Strict Verification:** Registration is restricted strictly to users with designated college email IDs (`.edu` or domain set in env).
- **Rich Marketplace:** Upload up to 5 images per post, specify condition, category, price, and location on campus.
- **Smart Browsing:** Search and filter items by relevance, price, and category. Only unsold items are displayed.
- **Real-Time Communication:** In-app encrypted chat specifically built on Socket.io for immediate and secure negotiation. No need to hand out phone numbers.
- **Dashboard:** Manage your own postings, mark items as sold, or delete old ones.

## Technologies
- **Frontend**: React (with Vite), TailwindCSS v4, React Router v7, Lucide Icons, Axios.
- **Backend**: Node.js, Express, MongoDB with Mongoose, Socket.io for WebSockets, JSONWebToken (JWT), Bcryptjs, Multer for local storage.

## Installation & Setup

1. **Clone the repository.**
2. **Install Backend Dependencies:**
   ```bash
   cd backend
   npm install
   ```
3. **Configure Backend Environment:**
   Update the `.env` file in the `backend/` directory with your MongoDB credentials.
4. **Run Backend Server:**
   ```bash
   npm run dev
   ```
   (Server defaults to http://localhost:5000)

5. **Install Frontend Dependencies:**
   ```bash
   cd frontend
   npm install
   ```
6. **Run Frontend Application:**
   ```bash
   npm run dev
   ```
   (Vite app defaults to http://localhost:5173)

Enjoy the safe campus marketplace!
