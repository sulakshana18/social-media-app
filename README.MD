# Social Media App

A modern full-stack social media web application built using:

* HTML5
* CSS3
* JavaScript
* Vite
* Supabase
* PostgreSQL

---

# Features

## Authentication

* User Registration
* User Login
* Logout
* Session Management

## User Profiles

* Edit Profile
* Upload Avatar
* Follow / Unfollow Users

## Posts

* Create Posts
* Upload Images
* Upload Videos
* Like Posts
* Comment on Posts
* Delete Posts

## Feed System

* Dynamic Feed
* Responsive Layout
* Latest Posts

## Realtime Messaging

* Send Messages
* Receive Messages
* Realtime Chat

## Notifications

* Likes Notifications
* Comments Notifications
* Follow Notifications

## Stories & Reels

* Upload Stories
* Upload Reels
* View Stories/Reels

## Admin Dashboard

* Manage Users
* Manage Posts
* View Reports

---

# Technology Stack

## Frontend

* HTML5
* CSS3
* JavaScript
* Vite

## Backend Services

* Supabase

## Database

* PostgreSQL

## Authentication

* Supabase Auth

## Storage

* Supabase Storage

## Realtime Features

* Supabase Realtime

---

# Project Structure

```text
social-media-app/
│
├── index.html
├── login.html
├── register.html
├── profile.html
├── post.html
├── messages.html
├── explore.html
│
├── css/
│   ├── style.css
│   ├── auth.css
│   ├── home.css
│   ├── profile.css
│   ├── messages.css
│   └── responsive.css
│
├── js/
│   ├── supabase.js
│   ├── auth.js
│   ├── posts.js
│   ├── profile.js
│   ├── messages.js
│   ├── notifications.js
│   ├── upload.js
│   └── app.js
│
├── assets/
│   ├── images/
│   ├── icons/
│   ├── videos/
│   └── avatars/
│
├── components/
│   ├── navbar.html
│   ├── sidebar.html
│   ├── post-card.html
│   └── modal.html
│
├── pages/
│   ├── feed/
│   ├── reels/
│   ├── settings/
│   └── admin/
│
├── database/
│   ├── schema.sql
│   └── seed.sql
│
├── docs/
│   ├── api-notes.md
│   └── project-plan.md
│
├── .env
├── .gitignore
├── README.md
├── package.json
└── vite.config.js
```

---

# Installation

## 1. Clone Project

```bash
git clone your-repository-url
```

---

# 2. Open Project

```bash
cd social-media-app
```

---

# 3. Install Dependencies

```bash
npm install
```

---

# 4. Install Supabase SDK

```bash
npm install @supabase/supabase-js
```

---

# Environment Variables

Create `.env`

```env
VITE_SUPABASE_URL=https://your-project.supabase.co

VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

# Supabase Setup

## Create Supabase Project

1. Create project in Supabase
2. Copy:

   * Project URL
   * Anon Public Key

---

# Database Setup

Run:

```text
database/schema.sql
```

Then run:

```text
database/seed.sql
```

Inside Supabase SQL Editor.

---

# Run Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

---

# Authentication Flow

```text
Register User
      ↓
Supabase Auth
      ↓
Save User Profile
      ↓
Login User
      ↓
Create Session
      ↓
Redirect to Feed
```

---

# Storage Buckets

Create these buckets in Supabase Storage:

* avatars
* post-images
* post-videos
* stories
* reels

---

# Main Database Tables

* users
* posts
* comments
* likes
* followers
* messages
* notifications
* bookmarks
* stories
* reels
* reports

---

# Recommended VS Code Extensions

Use in Visual Studio Code:

* Live Server
* Prettier
* ESLint
* Material Icon Theme
* GitLens
* Path Intellisense
* Auto Rename Tag

---

# Security

## Important Rules

### Safe for Frontend

Use:

```env
VITE_SUPABASE_ANON_KEY
```

### Never Expose

Do NOT expose:

* service_role key
* database password

---

# Deployment

## Frontend Hosting

* Vercel
* Netlify

## Backend Hosting

* Supabase

---

# Future Improvements

* AI chatbot
* Video calling
* Push notifications
* Dark mode
* Mobile app
* PWA support
* OAuth login

---

# Development Order

1. Supabase Setup
2. Authentication
3. User Profiles
4. Posts System
5. Feed
6. Likes & Comments
7. Messaging
8. Notifications
9. Reels & Stories
10. Admin Dashboard
11. Deployment

---

# Author

Social Media App Project

Built using:

* HTML
* CSS
* JavaScript
* Supabase
* PostgreSQL

---

# License

This project is for educational and portfolio purposes.
