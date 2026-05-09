# FundForge AI

A complete **AI-powered funding proposal platform** built with **React + Vite**, **Express**, and **MongoDB**.

## 🎯 Features

✅ **User Authentication** - Register/Login with JWT tokens
✅ **Proposal Management** - Create, read, update, delete proposals
✅ **Funding System** - Investors can fund proposals
✅ **AI Integration** - Score and improve proposals using OpenAI
✅ **Real-time Progress** - Track proposal funding progress
✅ **Investment Insights** - AI-powered investment analysis

---

## 📁 Project Structure

```
fundforge-ai/
├── backend/
│   ├── config/              # Database configuration
│   ├── models/              # MongoDB schemas (User, Proposal, Funding)
│   ├── routes/              # API routes
│   ├── controllers/         # Business logic
│   ├── middleware/          # Authentication middleware
│   ├── package.json
│   ├── server.js            # Express app
│   ├── .env                 # Environment variables
│   └── .gitignore
│
└── frontend/
    ├── src/
    │   ├── components/      # React components (Navbar, Cards, etc.)
    │   ├── pages/           # Pages (Home, Login, Dashboard, etc.)
    │   ├── utils/           # API utilities
    │   ├── App.jsx          # Main app component
    │   ├── main.jsx         # Entry point
    │   └── index.css        # Global styles + Tailwind
    ├── public/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── .gitignore
```

---

## 🚀 Quick Start

### Backend Setup

1. **Navigate to backend**:
```bash
cd backend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure `.env`** (already created):
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/fundforge
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d
NODE_ENV=development
OPENAI_API_KEY=sk-your-openai-api-key-here
```

4. **Make sure MongoDB is running**:
```bash
mongod
```

5. **Start backend**:
```bash
npm run dev
```

Backend will run on: `http://localhost:5000`

---

### Frontend Setup

1. **Navigate to frontend**:
```bash
cd frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start development server**:
```bash
npm run dev
```

Frontend will run on: `http://localhost:3000`

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register      → Register new user
POST   /api/auth/login         → Login user
GET    /api/auth/me            → Get current user (Protected)
GET    /api/auth/logout        → Logout (Protected)
```

### Proposals
```
GET    /api/proposals          → Get all proposals
GET    /api/proposals/:id      → Get single proposal
POST   /api/proposals          → Create proposal (Protected)
PUT    /api/proposals/:id      → Update proposal (Protected)
DELETE /api/proposals/:id      → Delete proposal (Protected)
PUT    /api/proposals/:id/submit → Submit for review (Protected)
GET    /api/proposals/user/my-proposals → User's proposals (Protected)
```

### Funding
```
GET    /api/funding            → Get all fundings
GET    /api/funding/:id        → Get single funding
POST   /api/funding            → Fund proposal (Protected)
GET    /api/funding/proposal/:proposalId → Get proposal fundings
GET    /api/funding/user/my-fundings → Get user's fundings (Protected)
PUT    /api/funding/:id/cancel → Cancel funding (Protected)
```

### AI Routes
```
POST   /api/ai/score-proposal/:proposalId → Score proposal (Protected)
POST   /api/ai/improve-proposal/:proposalId → Improve proposal (Protected)
POST   /api/ai/insights/:proposalId → Get AI insights
POST   /api/ai/summary/:proposalId → Generate summary
```

---

## 🗄️ Database Models

### User
- name, email, password (hashed), company, role (entrepreneur/investor)
- JWT token generation & password matching methods

### Proposal
- title, description, category, budget, targetAmount
- creator (User reference), status, fundedAmount
- AI score, improvements, funding history

### Funding
- proposal (Proposal reference), funder (User reference)
- amount, status, transactionId, paymentMethod
- message, timestamp

---

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs (password hashing)
- Axios (HTTP client)
- OpenAI API

**Frontend:**
- React 18
- Vite (build tool)
- React Router (routing)
- Tailwind CSS (styling)
- Axios (API calls)

---

## 📝 Features Explained

### 1. **User Authentication**
- Users register as Entrepreneur or Investor
- Login generates JWT token
- Token stored in localStorage
- Protected routes check for valid token

### 2. **Proposal Management**
- Entrepreneurs create proposals with title, description, budget
- Proposals start in "draft" status
- Can be updated or submitted for review
- Funding progress tracked in real-time

### 3. **Funding System**
- Investors browse proposals
- Can fund proposals with any amount
- Funding updates proposal's fundedAmount
- When fully funded, proposal status changes to "funded"
- Funding history tracks all investors

### 4. **AI Features**
- **Score**: AI rates proposals 0-100
- **Improve**: AI enhances proposal text
- **Insights**: AI provides investment analysis
- **Summary**: AI generates executive summary
- Uses OpenAI GPT-3.5 (with mock data fallback)

---

## 🧪 Testing

### Test Backend (PowerShell):
```powershell
# Register user
$regResp = Invoke-WebRequest -Method POST `
  -Uri "http://localhost:5000/api/auth/register" `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"name":"Test","email":"test@example.com","password":"pass123","role":"entrepreneur"}' `
  -UseBasicParsing
$token = ($regResp.Content | ConvertFrom-Json).token

# Create proposal
$propResp = Invoke-WebRequest -Method POST `
  -Uri "http://localhost:5000/api/proposals" `
  -Headers @{"Authorization"="Bearer $token"} `
  -Body '{"title":"AI App","description":"Innovative AI","category":"technology","budget":250000,"targetAmount":500000}' `
  -UseBasicParsing
```

### Test Frontend:
1. Open http://localhost:3000
2. Register a new account
3. Create a proposal
4. Create another account as investor
5. Fund the proposal
6. View proposal details with AI insights

---

## 🔐 Security Features

- ✅ Passwords hashed with bcrypt (10 salt rounds)
- ✅ JWT token-based authentication (7-day expiry)
- ✅ Protected routes require valid token
- ✅ User can only modify their own proposals
- ✅ No password returned in API responses
- ✅ CORS enabled for frontend access
- ✅ Environment variables for sensitive data

---

## 📚 Environment Variables

### Backend (.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/fundforge
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d
NODE_ENV=development
OPENAI_API_KEY=sk-your-openai-api-key-here
```

---

## 🚢 Deployment Ready

This project is ready to deploy to:
- **Backend**: Heroku, Railway, Render, AWS
- **Frontend**: Vercel, Netlify, GitHub Pages
- **Database**: MongoDB Atlas, AWS, Azure

---

## 📊 Statistics

- 📝 **Total Lines of Code**: ~2000+ (Backend + Frontend)
- 🔌 **API Endpoints**: 20+
- 🧩 **React Components**: 5+
- 📄 **Database Models**: 3
- ✨ **Features**: 8+

---

## 🎓 Learning Outcomes

This project demonstrates:
- ✅ Full-stack web development
- ✅ MERN stack proficiency
- ✅ JWT authentication
- ✅ RESTful API design
- ✅ Database modeling
- ✅ React routing & state management
- ✅ Tailwind CSS styling
- ✅ API integration (OpenAI)
- ✅ Error handling & validation
- ✅ Production-ready code structure

---

## 📞 Support

For issues or questions, refer to:
- Backend logs: Check terminal where server is running
- Frontend console: Browser DevTools (F12)
- MongoDB: Check compass or mongo shell

---

**Happy Coding! 🚀**

