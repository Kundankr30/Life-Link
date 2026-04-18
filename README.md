# LifeLink - Integrated Healthcare Management System

LifeLink is a comprehensive healthcare platform designed to synchronize critical medical resources like hospital beds and blood bank inventory in real-time. It provides dedicated interfaces for both patients and hospital administrators.

## 🚀 Key Features

### For Patients
- **Real-time Bed Search:** Find available General, ICU, and Ventilator beds in your city.
- **Easy Booking:** Book hospital beds instantly with a simplified patient intake form.
- **Blood Donation:** Schedule blood donation appointments at specific hospitals with preferred time slots.
- **Blood Search:** Unified search for hospital blood bank inventory and verified individual donors.
- **Personal Dashboard:** Track your admission status and upcoming donation schedules in one terminal.

### For Hospital Administrators
- **Resource Management:** Live control over bed availability and blood group inventory.
- **Admission Logs:** Real-time tracking of admitted patients with discharge/cancel capability.
- **Donation Schedules:** Manage upcoming blood donations and hero donor details.
- **Safe Sync:** Update facility configurations without losing live patient data.

## 🛠️ Tech Stack
- **Frontend:** React.js, Tailwind CSS, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Authentication:** JSON Web Tokens (JWT), Bcrypt.js

## ⚙️ Setup Instructions

### Backend (Server)
1. Navigate to the `server` directory.
2. Install dependencies: `npm install`
3. Configure `.env` file:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```
4. Start the server: `npm run dev`

### Frontend (Client)
1. Navigate to the `client` directory.
2. Install dependencies: `npm install`
3. Start the application: `npm run dev`

## 🔐 Credentials (Seeded)
- **Admin Dashboard:** Log in using any Hospital ID (e.g., `AIIMS001`, `KIMS001`, `SUM001`) as both **ID** and **Password**.
- **Test Patient:** Phone: `9876543210`, Password: `password123`

## 📦 Project Structure
```
sparkfinal/
├── client/          # React frontend
└── server/          # Express backend & models
```
# Life-Link
