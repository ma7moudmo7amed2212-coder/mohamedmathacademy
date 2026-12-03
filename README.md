# Mohamed Abdelhakam Math Academy

Arabic RTL educational academy web app starter (React + TypeScript + Tailwind + Express + Supabase/PostgreSQL).

## Included in this delivery
- Arabic public landing page with academy introduction, stages, features and booking request form.
- Owner login using Supabase Auth.
- Owner dashboard with summary cards, student account list, preliminary student intake, group management and booking review/status changes.
- Express API with bearer-token validation, owner-role checks and health endpoint.
- Supabase SQL schema, triggers and RLS policies.

## Requirements
- Node.js 20 LTS or newer
- Supabase project
- Git (optional)

## 1. Create Supabase database
1. Create a project at https://supabase.com.
2. Open SQL Editor and run all of `supabase/schema.sql`.
3. In Project Settings → API, copy Project URL and anon/public key.
4. In Authentication settings, disable public signups if you want owner-only account creation. Create the owner's account from Supabase Dashboard → Authentication → Users → Add user.
5. After creating the owner user, promote that user with this SQL (replace the UUID):

```sql
update public.profiles set role = 'owner', full_name = 'الأستاذ محمد عبدالحكم'
where id = 'OWNER_AUTH_USER_UUID';
```

Do not expose the Supabase service-role key in frontend or commit it to Git.

## 2. Configure environment files
Copy `frontend/.env.example` to `frontend/.env.local` and set:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_API_URL=http://localhost:4000/api
```

Copy `backend/.env.example` to `backend/.env` and set the same URL/key plus:

```env
PORT=4000
FRONTEND_URL=http://localhost:5173
```

Use only the anon/public key here. The API verifies the user's Supabase access token and applies RLS.

## 3. Run locally
From the project root:

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
npm run dev
```

Frontend: http://localhost:5173  
Backend health: http://localhost:4000/api/health

## 4. Deployment
### Backend (Render)
- Create a Web Service from this GitHub repository.
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`
- Environment variables: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `FRONTEND_URL` (your deployed Vercel URL), `NODE_ENV=production`.
- Render supplies `PORT` automatically.

### Frontend (Vercel)
- Import the same repository.
- Root Directory: `frontend`
- Build Command: `npm run build`
- Output Directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL` (your Render API URL ending in `/api`).
- Redeploy after setting environment variables.

Update the backend `FRONTEND_URL` to the exact Vercel domain and redeploy the backend.

## Important implementation notes / next production work
This is a working MVP foundation, not yet the entire specification. The current version does not yet implement student/parent portals, attendance, exams/grades, file library/storage, notifications, expenses, detailed finance reports, schedule conflict detection, capacity-safe transactional booking, audit-log automation, password reset/invitations, or payment gateway integration. These should be added and tested before onboarding real students. Booking approval is currently a status update and does not yet reserve a seat transactionally. Student intake records are preliminary leads, not authenticated student accounts.

Security checklist before production:
- Keep RLS enabled; never use service-role keys in the browser.
- Restrict Auth signups to owner-managed invitations.
- Add rate limiting / CAPTCHA to the public booking endpoint.
- Implement database transactions or RPC functions for capacity and time-conflict rules.
- Add audit triggers, backup policy and private Storage bucket policies.
- Test every RLS policy with anonymous, student, parent and owner accounts.
