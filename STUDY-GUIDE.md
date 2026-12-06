# Simple Guide — IIUI Campus Management System

This project keeps the existing IIUI Campus Portal idea and uses simple React and MERN code.

## React topics used

- **JSX:** HTML-like code written inside JavaScript.
- **Function components:** each file in `client/src/components` or `client/src/pages` returns UI.
- **Props:** a parent sends data or a function to a child, for example `CourseCard` receives a course.
- **useState:** stores changing values, such as form text, courses, search text and menu open/close.
- **useEffect:** loads information from the API when a page opens, or when a dependency changes.
- **useContext:** `AuthContext` shares the logged-in user and login/logout functions across pages.
- **Custom hook:** `useAuth()` is a small helper that reads the Auth Context.
- **map():** displays each course, result or complaint in a list. Each item has a unique `key`.
- **React Router:** changes pages without reloading the whole website.

## Important difference

- **404 page:** appears when someone opens a URL that does not exist in the app.
- **Loading indicator:** appears while the app is waiting for information from the backend.
- **Error message:** appears if the request fails.

These are three different situations.

## Main folders

- `client/src/components` — small reusable UI parts.
- `client/src/pages` — website pages.
- `client/src/context` — shared login information.
- `client/src/services` — API request code.
- `server/routes` — API URLs and request methods.
- `server/models` — MongoDB collection rules.
- `server/middleware` — login token and admin checks.

## Run the project

1. Open a terminal in `server`, run `npm install`.
2. Copy `.env.example` to `.env` and add your Atlas connection string and JWT secret.
3. Run `npm run seed`, then `npm run dev`.
4. Open another terminal in `client`, run `npm install`.
5. Create `client/.env` with `VITE_API_URL=http://localhost:5000/api`.
6. Run `npm run dev` and open the Vite URL shown in the terminal.

Demo accounts (only after running the seed command):
- Admin: `admin@iiu.edu.pk` / `Admin123`
- Student: `student@iiu.edu.pk` / `Student123`

Change demo passwords before deploying. Never upload `.env` files to GitHub.
