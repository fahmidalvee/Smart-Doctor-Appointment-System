# Smart Doctor Appointment System - Web Version

This is a full-stack web version of the Smart Doctor Appointment System.

## Tech Stack
- Frontend: React + Vite
- Backend: Node.js + Express.js
- Database: MySQL
- Auth: JWT + bcrypt password hashing

## Folder Location

Put this folder inside your project root:

`E:\Smart Doctor Appointment System - Project CSE327\smart-doctor-web`

## Step 1: Create MySQL database

Open MySQL Workbench, create a new SQL tab, paste the contents of:

`backend/db.sql`

Then run it.

## Step 2: Backend setup

Open terminal:

```bash
cd "E:\Smart Doctor Appointment System - Project CSE327\smart-doctor-web\backend"
npm install
copy .env.example .env
npm run dev
```

Edit `.env` if your MySQL password is not empty.

Default backend URL:

`http://localhost:5000`

## Step 3: Frontend setup

Open another terminal:

```bash
cd "E:\Smart Doctor Appointment System - Project CSE327\smart-doctor-web\frontend"
npm install
npm run dev
```

Default frontend URL:

`http://localhost:5173`

## Demo logins

Patient:
- Email: patient@demo.com
- Password: password123

Doctor:
- Email: doctor@demo.com
- Password: password123

Admin:
- Email: admin@demo.com
- Password: password123

## Features Completed

### Patient
- Register
- Login
- Select role during login
- Search doctors
- View doctor slots
- Book appointment
- Cancel appointment
- Reschedule appointment
- View appointment history
- View prescriptions
- View notifications

### Doctor
- Login
- View dashboard
- Add availability slots
- View appointment list
- Complete appointment
- Add prescription

### Admin
- Login
- View dashboard statistics
- Add doctors
- View doctors
- View users
- View appointments

## Important Note

This is a student-friendly full-stack implementation. For real hospital use, you would need stronger security, HTTPS hosting, audit logs, professional testing, and privacy compliance.