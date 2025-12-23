# Quick Setup Guide

## Backend Setup (5 minutes)

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Setup MySQL Database

```sql
-- Login to MySQL
mysql -u root -p

-- Run these commands:
CREATE DATABASE pg_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pgadmin'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON pg_management.* TO 'pgadmin'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 3. Load Schema

```bash
mysql -u pgadmin -p pg_management < schema.sql
```

### 4. Configure Environment

```bash
cp .env.example .env
# Edit .env with your MySQL credentials
```

**Example .env**:

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=pgadmin
DB_PASSWORD=yourpassword
DB_NAME=pg_management

JWT_SECRET=super_secret_key_min_32_characters_long_change_this
JWT_EXPIRE=7d
JWT_COOKIE_EXPIRE=7

FRONTEND_URL=http://localhost:3000
```

### 5. Create Admin User

```bash
npm run seed
# Enter email: admin@pg.com
# Enter password: admin123 (or your choice)
```

### 6. Start Backend

```bash
npm run dev
```

✅ Backend running on http://localhost:5000

---

## Frontend Setup (2 minutes)

### 1. Install Dependencies

```bash
# In project root (not in backend folder)
cd ..
npm install
```

### 2. Configure Environment

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 3. Start Frontend

```bash
npm run dev
```

✅ Frontend running on http://localhost:3000

---

## Test the Backend

```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@pg.com","password":"admin123"}' \
  -c cookies.txt

# Get user
curl http://localhost:5000/api/auth/me -b cookies.txt

# Create a PG
curl -X POST http://localhost:5000/api/pg \
  -H "Content-Type: application/json" \
  -d '{"name":"Test PG","location":"Mumbai"}' \
  -b cookies.txt

# Get dashboard stats
curl http://localhost:5000/api/pg/dashboard/stats -b cookies.txt
```

---

## What's Working Now

✅ Complete Backend API (35 endpoints)
✅ MySQL Database with triggers
✅ Authentication with JWT
✅ Redux Store configured
✅ All API clients ready

## What Needs UI Development

The backend is complete. Now you need to build the frontend pages:

1. Update layout.js with Redux Provider
2. Connect login page to Redux
3. Build Dashboard UI
4. Build PG Management UI
5. Build Room/Bed Management UI
6. Build Tenant Management UI
7. Build Expense Management UI

See README.md and walkthrough.md for detailed documentation.

---

## Troubleshooting

### MySQL Connection Failed

-   Check MySQL is running: `mysql -u root -p`
-   Verify credentials in `.env`
-   Ensure database exists: `SHOW DATABASES;`

### Backend Port Already in Use

-   Change PORT in `backend/.env` to 5001 or another port
-   Update `NEXT_PUBLIC_API_URL` in frontend `.env.local`

### Frontend npm install fails

-   Delete `node_modules` and `package-lock.json`
-   Run `npm install` again

---

**You're all set! The backend is production-ready. Time to build the UI! 🚀**
