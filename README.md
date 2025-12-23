# PG Management System

A production-ready, full-stack PG (Paying Guest) Management System built with Next.js, Express.js, and MySQL.

## 🚀 Tech Stack

### Frontend

-   **Next.js 14** (App Router)
-   **Tailwind CSS** - Styling
-   **Redux Toolkit** - State management
-   **react-hook-form** - Form validation
-   **Axios** - HTTP client
-   **Recharts** - Data visualization

### Backend

-   **Node.js** & **Express.js**
-   **MySQL** - Database
-   **bcryptjs** - Password hashing
-   **JWT** - Authentication
-   **cookie-parser** - HttpOnly cookies

## 📁 Project Structure

```
PG-Management/
├── backend/                    # Express backend
│   ├── config/                 # Database configuration
│   ├── controllers/            # Business logic
│   ├── middleware/             # Auth & error handling
│   ├── models/                 # Database models
│   ├── routes/                 # API routes
│   ├── scripts/                # Utility scripts
│   ├── utils/                  # Helper functions
│   ├── schema.sql              # Database schema
│   ├── .env.example            # Environment template
│   └── server.js               # Entry point
│
├── src/                        # Next.js frontend
│   ├── app/                    # App router pages
│   ├── components/             # Reusable components
│   ├── hooks/                  # Custom hooks
│   ├── lib/                    # Utilities (API client)
│   └── store/                  # Redux store & slices
│
├── package.json                # Frontend dependencies
└── README.md                   # This file
```

## 🛠️ Setup Instructions

### Prerequisites

-   Node.js (v18+)
-   MySQL (v8+)
-   MySQL Workbench (recommended)

### 1. Backend Setup

#### A. Install Backend Dependencies

```bash
cd backend
npm install
```

#### B. Setup MySQL Database

```sql
-- Login to MySQL
mysql -u root -p

-- Create database
CREATE DATABASE pg_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user (DO NOT use root in production)
CREATE USER 'pgadmin'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON pg_management.* TO 'pgadmin'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

#### C. Run Database Schema

```bash
mysql -u pgadmin -p pg_management < schema.sql
```

#### D. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=pgadmin
DB_PASSWORD=your_secure_password
DB_NAME=pg_management

JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

FRONTEND_URL=http://localhost:3000
```

#### E. Create Admin User

```bash
npm run seed
```

Follow prompts to enter admin email and password.

#### F. Start Backend Server

```bash
npm run dev
```

Backend runs on `http://localhost:5000`

### 2. Frontend Setup

#### A. Install Frontend Dependencies

```bash
# In project root
npm install
```

#### B. Configure Environment

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

#### C. Start Frontend

```bash
npm run dev
```

Frontend runs on `http://localhost:3000`

## 📊 Database Schema

### Tables

**users** - Admin authentication

-   id, email, password_hash, reset_token, reset_token_expiry, created_at

**pgs** - Paying Guest properties

-   id, name, location, created_at

**rooms** - Rooms within PGs

-   id, pg_id, room_number, created_at

**beds** - Beds with rent amounts

-   id, room_id, bed_number, rent, status (vacant/occupied), created_at

**tenants** - Tenant information

-   id, name, mobile, bed_id, join_date, leave_date, created_at

**expenses** - Expense tracking

-   id, pg_id (nullable), type, amount, date, description, created_at

### Triggers

-   Auto-update bed status when tenants join/leave
-   Automatic status management on tenant operations

## 🔌 API Endpoints

### Authentication

-   `POST /api/auth/login` - Login
-   `POST /api/auth/logout` - Logout
-   `GET /api/auth/me` - Get current user
-   `POST /api/auth/forgot-password` - Request reset token
-   `POST /api/auth/reset-password` - Reset password

### PG Management

-   `GET /api/pg` - Get all PGs
-   `POST /api/pg` - Create PG
-   `GET /api/pg/:id` - Get PG
-   `PUT /api/pg/:id` - Update PG
-   `DELETE /api/pg/:id` - Delete PG
-   `GET /api/pg/dashboard/stats` - Dashboard statistics

### Rooms & Beds

-   `GET /api/room` - Get all rooms
-   `POST /api/room` - Create room
-   `GET /api/bed` - Get all beds
-   `POST /api/bed` - Create bed
-   `PUT /api/bed/:id` - Update bed

### Tenants

-   `GET /api/tenant` - Get all tenants
-   `POST /api/tenant` - Create tenant
-   `PUT /api/tenant/:id` - Update tenant
-   `DELETE /api/tenant/:id` - Delete tenant

### Expenses

-   `GET /api/expense` - Get all expenses
-   `POST /api/expense` - Create expense
-   `GET /api/expense/stats` - Get statistics
-   `GET /api/expense/monthly/:year` - Monthly breakdown

## 🎯 Features

### Implemented ✅

-   **Backend API** - Complete Express server with all endpoints
-   **Database** - MySQL schema with proper relationships
-   **Authentication** - JWT with httpOnly cookies
-   **Password Security** - bcrypt hashing
-   **Redux Store** - Complete state management setup
-   **API Client** - Axios with interceptors
-   **Error Handling** - Centralized error middleware
-   **SQL Injection Protection** - Parameterized queries
-   **Auto Seed Script** - Admin user creation

### Frontend Pages Required 🔨

The following pages need to be created (structure exists):

1. **Update Layout** - Add Redux Provider
2. **Update Login Page** - Connect to Redux
3. **Protected Route** - Use Redux auth
4. **Dashboard** - Statistics and charts
5. **PG Management** - CRUD for PGs
6. **Rooms & Beds** - Management interface
7. **Tenants** - Add/remove tenants
8. **Expenses** - Expense tracking

## 📝 Business Logic

### Revenue Calculation

-   **Monthly Revenue** = SUM(rent of all occupied beds)
-   **Yearly Revenue** = Monthly Revenue × 12
-   **Net Profit** = Revenue − Expenses

> ⚠️ **Important**: Revenue is calculated dynamically, NOT stored in database

### Bed Status Management

-   Automatically set to **occupied** when tenant added
-   Automatically set to **vacant** when tenant leaves
-   Managed by MySQL triggers

## 🔒 Security Features

-   ✅ JWT authentication with httpOnly cookies
-   ✅ Password hashing with bcrypt (10 rounds)
-   ✅ SQL injection protection
-   ✅ CORS configuration
-   ✅ Input validation
-   ✅ Centralized error handling
-   ✅ Separate database user (not root)
-   ✅ Environment variables for secrets

## 🧪 Testing

### Test Backend API

```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pg.com","password":"yourpassword"}' \
  -c cookies.txt

# Get current user
curl http://localhost:5000/api/auth/me -b cookies.txt

# Create PG
curl -X POST http://localhost:5000/api/pg \
  -H "Content-Type: application/json" \
  -d '{"name":"Sunrise PG","location":"Mumbai"}' \
  -b cookies.txt
```

## 📦 Dependencies

### Backend

```json
{
    "express": "^4.18.2",
    "mysql2": "^3.6.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.2",
    "dotenv": "^16.3.1",
    "cors": "^2.8.5",
    "cookie-parser": "^1.4.6",
    "express-validator": "^7.0.1"
}
```

### Frontend

```json
{
    "next": "^14.2.0",
    "react": "^18.3.0",
    "@reduxjs/toolkit": "^2.0.0",
    "react-redux": "^9.0.0",
    "axios": "^1.6.0",
    "react-hook-form": "^7.48.0",
    "recharts": "^2.10.0",
    "tailwindcss": "^3.4.0"
}
```

## 🚢 Production Deployment

### Backend

1. Set `NODE_ENV=production` in `.env`
2. Use strong JWT secret (32+ characters)
3. Use HTTPS in production
4. Use proper MySQL user (not root)
5. Enable MySQL SSL if remote
6. Set up proper CORS origins
7. Use process manager (PM2)

### Frontend

1. Build Next.js app: `npm run build`
2. Set `NEXT_PUBLIC_API_URL` to production backend
3. Deploy to Vercel/Netlify or use `npm start`

## ⚠️ Important Notes

1. **DO NOT** commit `.env` files
2. **DO NOT** use root MySQL user in production
3. **DO NOT** expose reset tokens in API response (use email in production)
4. Change default JWT secret before deployment
5. Use HTTPS in production for cookies to work properly

## 📖 Next Steps

Since the backend is complete, you need to:

1. **Install new frontend dependencies**:

    ```bash
    npm install
    ```

2. **Update the Next.js layout** to wrap the app with Redux Provider

3. **Create/update frontend pages** to use Redux hooks and forms

4. **Build UI components** for each management section

See `/backend/README.md` for detailed backend documentation.

## 📄 License

MIT

---

**Built with ❤️ for efficient PG Management**
