# UPI SHIELD — Your Digital Payment Guardian

**Stay Alert. Stay Secure.**

Interactive Digital Payment Scam Awareness and Prevention Platform built with **React + Vite + Tailwind CSS + Lucide + Recharts + Axios** on the frontend and **Node.js + Express + MongoDB (Mongoose) + JWT + NLP Scam Detection** on the backend.

> **Note:** This new full-stack MERN platform lives in `upi-shield-app/` so existing files in the parent workspace remain untouched.

## Features

1. **Personalized Cybersecurity Dashboard** — Digital Safety Score ring, scanned messages count, quiz stats, learning & simulation progress, earned badges, daily tip, recent activity, alerts, and interactive Recharts visualizations.
2. **Secure Authentication & Roles** — Registration, login, logout, forgot password, reset password, profile management, password change, bcrypt hashing, JWT tokens, protected routes, and `user` / `admin` role-based access.
3. **AI-Powered UPI Scam Detector** — Advisory scan for SMS, WhatsApp, payment requests, and URLs across **12 scam patterns** (fake cashback, lottery fraud, fake customer care, OTP theft, UPI PIN requests, QR code scams, phishing links, KYC fraud, screen-sharing fraud, fake payment screenshots, collect requests, impersonation fraud) with risk level (`LOW RISK`, `MEDIUM RISK`, `HIGH RISK`), score, keywords, explanations, URL analysis, history, and advisory disclaimer.
4. **Interactive Scam Simulation Lab** — 10 realistic fictional scenarios with branching choices, harmless educational consequences, points, takeaways, and completion tracking.
5. **Cybersecurity Awareness Quiz** — 55 randomized questions across Beginner, Intermediate, and Advanced levels with timer option, instant explanations, leaderboard, history, badges, and downloadable PNG completion certificate.
6. **Digital Payment Learning Hub** — 13 structured topics with visual flow infographics, key takeaways, official resources, search, category filters, and progress tracking.
7. **Fraud Incident Documentation** — Safe incident logging (explicitly warns against and blocks labeled PIN/OTP entry), optional evidence upload, internal review status, downloadable PDF summaries via `pdfkit`, and official reporting disclaimer.
8. **Emergency Help Center** — Prominent clickable **1930** National Cyber Crime Helpline, **https://cybercrime.gov.in/** portal link, bank/UPI guidance, and interactive response checklist.
9. **Local QR Code Safety Checker** — Client-side QR decoding via `jsQR` (images never leave the browser) and URI inspection without auto-opening decoded URLs or executing payments.
10. **Cybersecurity News & Alerts** — Curated official-source alerts with publication dates, search, category filter, and admin publishing tools.
11. **AI UPI Safety Assistant** — Interactive chatbot answering OTP, QR, cashback, KYC, screen-sharing, and post-fraud questions.
12. **Admin Console** — Overview stats, alert publishing/deletion, internal incident report status updates, and user listing.

## Quick Start

### 1. Install Dependencies
```bash
cd upi-shield-app
npm run install:all
```

### 2. Environment Setup
Copy `.env.example` to `server/.env` if you want to connect to your own MongoDB / Atlas instance or customize secrets:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/upi_shield
JWT_SECRET=your_strong_secret
CLIENT_URL=http://localhost:5173
```
If MongoDB is not running locally, the backend automatically switches to a persisted local JSON datastore (`server/data/local-store.json`) so the entire app works immediately out of the box!

### 3. Run in Development
Start the backend (Terminal 1):
```bash
npm run dev:server
```
Start the frontend (Terminal 2):
```bash
npm run dev:client
```
Open **http://localhost:5173** in your browser.

### 4. Production Single-Server Build
```bash
npm run build
npm start
```
The Express server serves the compiled `client/dist` SPA on **http://localhost:5000**.

## Demo Accounts (Seeded Automatically)
- **Normal User:** `demo@upishield.local` / `User@Shield2026!`
- **Administrator:** `admin@upishield.local` / `Admin@Shield2026!`

## Safety Disclaimers
- Automated scam analysis is advisory only and never guarantees safety.
- Documenting an incident inside UPI SHIELD does **not** automatically file an official police or cybercrime complaint—call **1930** and file at **https://cybercrime.gov.in/**.
- Never enter real UPI PINs, OTPs, CVVs, or banking passwords into any analysis tool or report form.
