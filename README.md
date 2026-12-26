# DriverWeb: Chauffeur Lead Management System
Future Interns Full Stack Web Development, Task 2. A booking website and mini CRM for a demo chauffeur business.

## Features
- Two-step booking form, booking reference, customer and owner emails (Brevo)
- Secure owner login (bcrypt, JWT in an httpOnly cookie, rate limiting)
- Lead list with source and status (new, contacted, converted), notes, follow-up dates
- Manual leads from WhatsApp, phone or referral; search, filter, conversion counts

## Stack
React (Vite), Node.js, Express, MongoDB (Mongoose)

## Run locally
Needs Node.js 20.6+ and MongoDB Atlas. Copy `server/.env.example` to `server/.env` and fill it in.

    cd server && npm install && npm run admin && npm run dev
    cd client && npm install && npm run dev     # second terminal

Website: http://localhost:5173. Dashboard: http://localhost:5173/admin

## Deploy (one Render web service)
- Build command: `npm run build`. Start command: `npm start`
- Environment variables: everything in `server/.env` (without quotes), plus `NODE_ENV=production`
- Optional `VITE_WHATSAPP` (digits only) for the website button
- MongoDB Atlas must allow Render's IP addresses, and Brevo must not block them
