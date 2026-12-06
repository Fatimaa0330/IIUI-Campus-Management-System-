# IIUI Campus Management System

A beginner-friendly MERN semester project for the IIUI Campus Management System.

## Technologies
- React + Vite
- React Router
- Node.js + Express
- MongoDB Atlas + Mongoose
- JWT + bcryptjs

## 1. Run the backend
Open a terminal in `server`:

```bash
npm install
```

Copy `.env.example` to `.env` and add your MongoDB Atlas connection string and a long JWT secret.

```bash
npm run seed
npm run dev
```

Backend runs at `http://localhost:5000`.

Demo accounts created by the seed command:
- Admin: `admin@iiu.edu.pk` / `Admin123`
- Student: `student@iiu.edu.pk` / `Student123` (other seeded students use the same password)
- Faculty records (e.g. `imran.malik@iiu.edu.pk`) use `Faculty123`

Change these passwords before deploying. These are sample accounts only.

## 2. Run the frontend
Open another terminal in `client`:

```bash
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Then run:

```bash
npm run dev
```

Open the Vite address shown in the terminal (normally `http://localhost:5173`).

## Admin portal (after login as admin)
Admin is redirected to `/admin`, which has a sidebar with these working pages:
- **Dashboard** - live stats, complaint status bars, students by department, recent items, quick actions
- **Students / Faculty** - add, edit, delete, search, status filter, activate/deactivate (inactive users cannot login)
- **Courses** - add, edit, delete, search, teacher suggestions
- **Timetables** - weekly view, add/edit/remove classes, room clash checking
- **Complaints** - search, filter, review, change status, reply to student, delete
- **Announcements** - publish for All / Students / Faculty, edit, delete

## Faculty portal
Faculty accounts are redirected to `/faculty`. The compact faculty workspace uses the same IIUI green theme and background and provides:
- Student and course selection
- Attendance entry (attended classes / total classes)
- Result upload with automatic grade and GPA-point calculation
- Saved attendance and results are visible in the relevant student portal pages

## Main features
- Student registration and login
- Admin, faculty and student roles
- Student dashboard and profile
- Course management (admin can add, edit and delete)
- Attendance and results (faculty can manage records)
- Student complaints and admin status updates
- Announcements
- Search, loading messages, error messages and delete confirmation
- Protected routes and a 404 page

## Important
- This is a student demonstration project, not an official IIUI system.
- Never upload `.env` to GitHub.
- Create your own GitHub branches and pull requests. Each group member must write, understand, and review their own work.
- For deployment, use MongoDB Atlas, Render (server folder) and Vercel (client folder).
- Set `CLIENT_URL` on Render to your deployed Vercel URL.
- Set `VITE_API_URL` on Vercel to your deployed Render API URL plus `/api`.
- Add the Vercel rewrite file already included in `client/vercel.json`.
