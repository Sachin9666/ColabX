# Project Collab App

A real-time project management and collaboration tool.

## Tech Stack
- **Frontend**: React, Tailwind CSS (v4), Redux Toolkit, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express, MongoDB, Socket.io
- **Design**: Glassmorphism, Dark Mode, Inter Font

## Getting Started

### Prerequisites
- Node.js
- MongoDB running locally (default: `mongodb://localhost:27017/project_mgmt_app`)

### Installation

1. **Install Dependencies**

   ```bash
   # Server
   cd server
   npm install

   # Client
   cd ../client
   npm install
   ```

2. **Run the Application**

   You will need two terminals.

   **Terminal 1 (Backend):**
   ```bash
   cd server
   npm run dev
   ```
   (Runs on http://localhost:5000)

   **Terminal 2 (Frontend):**
   ```bash
   cd client
   npm run dev
   ```
   (Runs on http://localhost:5173 or similar)

3. **Usage**
   - Open browser at frontend URL.
   - Login with any email/password (Mock auth enabled for UI demo).
   - Alternatively, valid backend routes are at `/api/auth/login` and `/api/auth/register`.

## Features Implemented (Phase 1)
- Project Structure Scaffolding
- Tailwind CSS v4 + Design System Setup
- Authentication UI (Login, Register with Glassmorphism)
- Dashboard UI (Responsive Sidebar, Project Grid)
- Redux Store (Auth Slice)
- Backend Server Setup (Express + Socket.io + Mongoose)
- User Model & Auth Routes
