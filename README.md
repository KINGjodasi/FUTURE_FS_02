# DriverWeb: Chauffeur Lead Management System
Future Interns Full Stack Web Development, Task 2. A booking website and mini CRM for a demo chauffeur business.

The web app is live on render: https://cape-elite-transfers.onrender.com/
admin: https://cape-elite-transfers.onrender.com/admin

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

DriverWeb: Chauffeur Lead Management System (Mini CRM)

Future Interns, Full Stack Web Development, Task 2 (2026)

A booking website and CRM for a chauffeur business in Cape Town. Visitors request a ride, the request becomes a lead, and the business owner follows it up from a private dashboard.

Live site: ADD-YOUR-RENDER-LINK-HERE The admin dashboard is at /admin (private). The free host sleeps when idle, so the first load can take about a minute.

Cape Elite Transfers is a demonstration business, not a real company.

The story

A visitor is flying into Cape Town and needs a driver. A small chauffeur business gets enquiries like this by phone, WhatsApp and websites. Messages get buried, follow-ups are forgotten and the booking goes elsewhere.

The task asked for a Client Lead Management System. Instead of filling a generic CRM with made-up contacts, I built it around this problem: the website creates the leads, and the CRM manages them.

Where leads come from
Source	How it gets in
website	The visitor completes the two-step booking form
whatsapp, phone, referral	The owner uses Add lead in the dashboard
How a lead travels
POST /api/leads
No
Yes
Visitor fills in booking form
Express API
Valid request?
Error shown on the form
MongoDB
Booking reference shown to visitor
Brevo email to customer
Brevo alert to owner
Admin dashboard
Owner adds WhatsApp or phone lead
The visitor picks a service and enters the trip, then their contact details.
The API validates the data and accepts only the fields a customer should control, so nobody can submit a lead already marked "converted".
The lead is saved with status new and a reference such as CET-1A2B3C.
The customer is told the request was received. It is not yet a confirmed booking.
Emails are sent after the response, so an email problem never loses a booking.
The lead appears in the dashboard, which refreshes every 30 seconds.
The CRM

The dashboard answers three questions: what is new, who needs a follow-up, and what converted.

Lead list with name, contact, source, status and date
Pipeline: new → contacted → converted
Notes with timestamps, and a follow-up date that flags leads which are due
Search by name, email, phone or reference, and filter by status
Analytics: total, new, converted and conversion rate
One-tap WhatsApp, call and email
Add and delete leads
How it is put together
Layer	Technology	Job
Frontend	React + Vite, CSS	Booking website and dashboard
Backend	Node.js + Express	REST API, validation, login
Database	MongoDB Atlas + Mongoose	Stores leads and notes
Email	Brevo HTTPS API	Confirmation and lead alert
Hosting	Render	One service for both API and website

The browser never talks to the database directly. Everything goes through the API. In production, Express also serves the built React app, so the site and API share one address.

client/src/   App.jsx, BookingForm.jsx (website), Admin.jsx (CRM)
server/
  app.js      routes and error handling
  models/     Lead.js (data rules)
  routes/     leads.js (public), auth.js (login), admin.js (CRM)
  services/   email.js
  middleware.js  protects admin routes
API
Method and path	Access	Purpose
POST /api/leads	Public	Submit a booking request
POST /api/auth/login, /logout	Public	Start or end a session
GET /api/auth/me	Admin	Check the session
GET, POST /api/admin/leads	Admin	List or add leads
PATCH, DELETE /api/admin/leads/:id	Admin	Update or delete
POST /api/admin/leads/:id/notes	Admin	Add a note
Security
Password stored as a bcrypt hash
Login session in an httpOnly, SameSite cookie (JWT, 8 hours)
Every admin route requires login
Rate limits on booking and login, plus a hidden spam trap
Secrets kept in environment variables, never in the repository
Setup

You need Node.js 20.6+, a MongoDB Atlas cluster and (for email) a Brevo account.

bash
git clone https://github.com/KINGjodasi/FUTURE_FS_02.git
cd FUTURE_FS_02/server
npm install
cp .env.example .env   # Windows: copy .env.example .env
# fill in .env
npm run admin          # creates your admin login
npm run dev

In a second terminal:

bash
cd FUTURE_FS_02/client
npm install
npm run dev

Website: http://localhost:5173. Dashboard: http://localhost:5173/admin.

Variable (server/.env)	Meaning
MONGODB_URI	Atlas connection string
BREVO_API_KEY, MAIL_FROM	Email key and verified sender
OWNER_EMAIL, BUSINESS_PHONE	Where alerts go, and the number shown to customers
ADMIN_EMAIL, ADMIN_PASSWORD_HASH, JWT_SECRET	Created by npm run admin

The optional website WhatsApp button uses VITE_WHATSAPP in client/.env.

Deployment (Render)
Build command: npm run build. Start command: npm start
Add the server variables without quote marks, plus NODE_ENV=production
Allow Render to reach Atlas and Brevo in their network security settings
Current limits and next steps
One business and one admin per installation
A booking request does not check vehicle availability
No online payments or automated quotations
Planned: several drivers on one system, a booking calendar and quotations
Author

Jodasi, BSc computer science and physics student at the University of the Western Cape. GitHub

## Deploy (one Render web service)
- Build command: `npm run build`. Start command: `npm start`
- Environment variables: everything in `server/.env` (without quotes), plus `NODE_ENV=production`
- Optional `VITE_WHATSAPP` (digits only) for the website button
- MongoDB Atlas must allow Render's IP addresses, and Brevo must not block them
