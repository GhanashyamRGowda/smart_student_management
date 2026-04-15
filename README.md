# 🎓 EduTrack — MERN Stack Student Management System

**MongoDB Atlas + Express + React + Node.js**

---

## 📁 Project Structure

```
sms-mern/
├── backend/
│   ├── config/db.js
│   ├── middleware/auth.js       ← JWT verification
│   ├── models/                  ← Mongoose schemas
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Course.js
│   │   ├── Attendance.js
│   │   └── Grade.js
│   ├── routes/
│   │   ├── auth.js              ← Login/Register + JWT signing
│   │   ├── students.js
│   │   ├── courses.js
│   │   ├── attendance.js
│   │   └── grades.js
│   ├── seed.js
│   ├── server.js
│   ├── .env                     ← PUT YOUR ATLAS URI HERE
│   └── package.json
├── frontend/
│   ├── public/index.html
│   ├── src/
│   │   ├── api/index.js         ← Axios + JWT header injection
│   │   ├── context/AuthContext.js
│   │   ├── components/
│   │   │   ├── Sidebar.js
│   │   │   └── utils.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── Students.js
│   │   │   ├── Courses.js
│   │   │   ├── Attendance.js
│   │   │   └── Grades.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── JWT_INFO.js                  ← How JWT works in this project
└── README.md
```

---

## 🌿 Step 1 — Connect MongoDB Atlas

### Create your Atlas cluster:
1. Go to **https://cloud.mongodb.com**
2. Sign up / Log in
3. Click **"Build a Database"** → choose **Free (M0)**
4. Select your region → Click **"Create"**
5. Set a **username** and **password** (save these!)
6. Under **"Where would you like to connect from?"** → choose **"My Local Environment"** → Add IP: `0.0.0.0/0` (allow all) → **Add Entry**
7. Click **"Go to Database"**
8. Click **"Connect"** → **"Drivers"** → copy the connection string

### Paste into backend/.env:
```env
PORT=5001
MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@YOUR_CLUSTER.mongodb.net/student_management?retryWrites=true&w=majority
JWT_SECRET=edutrack_super_secret_jwt_key_2024
JWT_EXPIRE=7d
```

Replace `YOUR_USERNAME`, `YOUR_PASSWORD`, `YOUR_CLUSTER` with your actual values.

---

## 🚀 Step 2 — Start the Backend

```bash
cd sms-mern/backend
npm install
npm run seed       ← populates Atlas with sample data
npm run dev        ← starts on http://localhost:5001
```

You should see:
```
✅ MongoDB Connected: YOUR_CLUSTER.mongodb.net
🚀 Backend: http://localhost:5001
```

---

## ⚛️ Step 3 — Start the React Frontend

Open a **new terminal**:

```bash
cd sms-mern/frontend
npm install        ← takes 2-3 minutes first time
npm start          ← opens http://localhost:3000
```

**Login:** `admin` / `admin123`

---

## 🔐 JWT Authentication Flow

```
User logs in
    ↓
POST /api/auth/login
    ↓
Server checks password (bcrypt)
    ↓
Server signs JWT with JWT_SECRET (expires in 7 days)
    ↓
Token stored in localStorage (key: sms_token)
    ↓
Every API request sends: Authorization: Bearer <token>
    ↓
backend/middleware/auth.js verifies token
    ↓
If valid → proceed | If expired/invalid → 401 → redirect to login
```

### To view your decoded JWT:
1. Open DevTools → Application → Local Storage
2. Copy the value of `sms_token`
3. Paste at **https://jwt.io**

---

## 🌐 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login → JWT |
| GET | `/api/auth/me` | ✅ | Current user |
| GET | `/api/students` | ✅ | List + filter + paginate |
| GET | `/api/students/stats` | ✅ | Dashboard stats |
| POST | `/api/students` | ✅ | Add student |
| PUT | `/api/students/:id` | ✅ | Update student |
| DELETE | `/api/students/:id` | ✅ | Delete student |
| GET | `/api/courses` | ✅ | All courses |
| POST | `/api/courses` | ✅ | Add course |
| PUT | `/api/courses/:id` | ✅ | Update course |
| DELETE | `/api/courses/:id` | ✅ | Delete course |
| GET | `/api/attendance` | ✅ | Records (filter by date/status) |
| POST | `/api/attendance/bulk` | ✅ | Mark whole class |
| GET | `/api/attendance/student/:id` | ✅ | Student report |
| GET | `/api/attendance/today/stats` | ✅ | Today's summary |
| GET | `/api/grades` | ✅ | All grades |
| GET | `/api/grades/report/:id` | ✅ | CGPA report card |
| POST | `/api/grades` | ✅ | Add grade (auto A+→F) |
| PUT | `/api/grades/:id` | ✅ | Update grade |
| DELETE | `/api/grades/:id` | ✅ | Delete grade |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Database | MongoDB Atlas (cloud) |
| ODM | Mongoose |
| Backend | Node.js + Express.js |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Frontend | React 18 |
| Routing | React Router v6 |
| HTTP | Axios |
| Fonts | Syne + DM Sans |

---

## ❗ Common Issues

**`MongoServerError: bad auth`**
→ Wrong username/password in Atlas URI. Re-check `.env`

**`ECONNREFUSED localhost:5001`**
→ Backend not running. Run `npm run dev` in backend folder.

**React shows blank page**
→ Run `npm install` in frontend folder first.

**Atlas connection timeout**
→ Your IP isn't whitelisted. Go to Atlas → Network Access → Add `0.0.0.0/0`
