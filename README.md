# CLIMORA — Local Climate Action Campaign Manager

Full-stack starter project: HTML/CSS/JavaScript + Node.js/Express + MongoDB Atlas.

## Requirements
- Node.js 20 or newer
- MongoDB Atlas account (or local MongoDB)
- VS Code

## 1. Configure MongoDB
1. Create a free MongoDB Atlas cluster.
2. Create a database user and allow your current IP in Network Access.
3. Copy the Node.js connection string.
4. Open `backend/.env` and replace `MONGODB_URI` with your connection string.
5. Replace `JWT_SECRET` with a long random secret.
6. Set `CLIENT_ORIGIN=http://127.0.0.1:5500` (or the exact Live Server origin).

Never upload `.env` to GitHub.

## 2. Run backend
Open a terminal in this folder:
```bash
cd backend
npm install
npm run dev
```
Check http://localhost:5000/ . It should return API status JSON.

## 3. Run frontend
In VS Code, install the Live Server extension. Open `frontend/index.html`, right-click, and choose **Open with Live Server**.

If Live Server uses `http://localhost:5500`, update `CLIENT_ORIGIN` in `.env` to that exact origin, then restart the backend.

## 4. Create an organizer/admin
Register normally. For a development demo only, open MongoDB Atlas → Browse Collections → users, find your account, and change `role` from `user` to `organizer` or `admin`. Never expose role selection in public registration.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/campaigns`, `GET /api/campaigns/mine`, `POST /api/campaigns`
- `PATCH /api/campaigns/:id`, `DELETE /api/campaigns/:id`
- `POST /api/volunteers/:campaignId/join`, `DELETE /api/volunteers/:campaignId/leave`
- `GET /api/volunteers/mine`
- `GET /api/users/dashboard`, `PATCH /api/users/profile`
- `POST /api/impact`, `GET /api/impact/summary`

## Deployment
- Deploy `backend` as a Node web service on Render.
- Set Render environment variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN`, `NODE_ENV=production`.
- Publish `frontend` with GitHub Pages or another static host.
- Change `frontend/config.js` API_URL to your deployed backend URL.
- Set `CLIENT_ORIGIN` to your exact deployed frontend origin.

## Important limitations
This is a college-project starter, not a security-audited production system. It uses JWT stored in browser localStorage for simplicity. Production deployment should use secure HTTP-only cookies, HTTPS, email verification/password reset, automated tests, backups, moderation workflows, and stricter audit logging. Impact reports are user-submitted and are not independently verified.
