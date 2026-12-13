# 🩺 DocConnect — Teleconsultation & Online Consultation Portal

A full-stack telemedicine platform built with React, Node.js, and JaaS (Jitsi as a Service) for HD video consultations.

![DocConnect](https://img.shields.io/badge/DocConnect-Telemedicine-10b981?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![Jitsi](https://img.shields.io/badge/Video-JaaS_8x8.vc-6c63ff?style=for-the-badge)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎥 **Video Consultations** | HD video calls powered by JaaS (Jitsi as a Service) — works on any device |
| 💬 **Live Chat** | Real-time messaging during and outside consultations via Socket.io |
| 📋 **Digital Prescriptions** | Doctors write e-prescriptions; patients view them anytime |
| 📅 **Appointment Booking** | Patients book time slots; real-time conflict detection |
| 🔔 **Notifications** | Live notifications for bookings, prescriptions, and updates |
| 👤 **Role-based Auth** | Separate patient and doctor flows with JWT authentication |
| 🌐 **Responsive UI** | Works on desktop, tablet, and mobile |

---

## 🏗️ Tech Stack

**Frontend**
- React 19
- Socket.io-client
- JaaS External API (8x8.vc)
- Custom CSS Design System (FRONX-inspired)

**Backend**
- Node.js + Express
- Socket.io
- JWT Authentication
- bcryptjs for password hashing
- In-memory data store (no database required)

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- npm v9+

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/docconnect.git
cd docconnect
```

### 2. Install dependencies

```bash
# Install server dependencies
npm install

# Install client dependencies
cd client && npm install && cd ..
```

### 3. Start the backend server

```bash
npm run server
```

The server starts at `http://localhost:5000`

You'll see:
```
🩺 DocConnect Server running on http://localhost:5000
```

### 4. Start the frontend (Patient — port 3001)

Open a **new terminal**:

```bash
cd client
npm start
```

> CRA will auto-open `http://localhost:3001` (or 3000 if 3001 is free)

### 5. Start a second frontend instance (Doctor — port 3000)

Open another **new terminal** (PowerShell):

```powershell
cd client
$env:PORT=3000; npm start
```

Or CMD:
```cmd
set PORT=3000&& npm start
```

---

## 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| 👤 Patient | `alex@docconnect.com` | `patient123` |
| 👨‍⚕️ Doctor | `sarah@docconnect.com` | `doctor123` |

Or register a new account from the role selection screen.

---

## 📱 Testing on Mobile (Same WiFi)

Find your machine's local IP:

```powershell
# PowerShell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -like "*Wi-Fi*" }
```

Then open on your phone:
```
http://YOUR_LOCAL_IP:3001   ← Patient
http://YOUR_LOCAL_IP:3000   ← Doctor
```

---

## 🎥 Video Call Flow

1. **Patient** books an appointment with a doctor
2. Both patient and doctor see the appointment in their dashboards
3. Click **"Join Video Call"** / **"Start Call"** on the appointment
4. JaaS (Jitsi) pre-join screen opens — configure camera/mic
5. Click **Join** — both participants enter the same room automatically
6. Full HD video + audio + in-call chat available

---

## 📁 Project Structure

```
docconnect/
├── server/
│   └── index.js          # Express + Socket.io backend
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.js                    # Main router + dashboards + video room
│       ├── styles.css                # Complete design system
│       ├── components/
│       │   ├── Navbar.js             # Sidebar + topnav
│       │   ├── Logo.js               # DocConnect SVG logo
│       │   ├── BookingModal.js       # Appointment booking
│       │   ├── PrescriptionModal.js  # Prescription write/view
│       │   └── Toast.js              # Notifications
│       ├── pages/
│       │   ├── Landing.js            # Home page
│       │   ├── Auth.js               # Login + Register + Role selector
│       │   ├── Doctors.js            # Doctor search & listing
│       │   └── Appointments.js       # Appointment management
│       └── context/
│           └── AppContext.js         # Global state + auth + API
└── package.json
```

---

## 🌐 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/doctors` | List doctors (filterable) |
| GET | `/api/doctors/:id/slots` | Get available slots |
| GET | `/api/appointments` | Get user appointments |
| POST | `/api/appointments` | Book appointment |
| PUT | `/api/appointments/:id/cancel` | Cancel appointment |
| POST | `/api/appointments/:id/prescription` | Add prescription |
| GET | `/api/notifications` | Get notifications |

---

## ⚙️ Environment Variables

Create `client/.env` to override defaults:

```env
# Server URL (auto-detected if not set)
REACT_APP_API_URL=http://localhost:5000/api

# React port (default: 3001 for patient)
PORT=3001
HOST=0.0.0.0
```

---

## 📝 Notes

- **Data is in-memory** — restarting the server resets all data except the two seed accounts
- **JaaS video** requires an internet connection (uses 8x8.vc infrastructure)
- **Camera permissions** must be granted when prompted in the Jitsi pre-join screen
- For production, replace the in-memory store with MongoDB or PostgreSQL

---

## 🤝 Contributing

1. Fork the repo
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — feel free to use this project for learning and development.

---

<div align="center">
  Built with ❤️ by Harsh Ranjan
</div>
