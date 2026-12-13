# DevProfile — Lesson 10 & Lesson 11 CI/CD Assignment

Full-stack **Express + PostgreSQL + React (Vite)** application with user registration, login, JWT authentication, avatar upload, automated tests (**Jest**, **Supertest**, **React Testing Library**), and a **GitHub Actions** CI/CD gate.

---

## Project Structure

```text
webdev-cicd-app/
├── .github/workflows/test.yml          # Phase 4: GitHub Actions CI workflow
├── package.json                        # Root npm workspaces (npm install / npm test)
├── backend/
│   ├── app.js                          # Express app (exported for Supertest)
│   ├── server.js                       # Server entry point (auto-runs setup.sql)
│   ├── jest.config.js                  # Phase 2: Jest config pointing to test setup
│   ├── .env.example                    # Env template (DATABASE_URL, DATABASE_URL_TEST, JWT_SECRET)
│   ├── db/
│   │   ├── pool.js                     # Safely switches to DATABASE_URL_TEST when NODE_ENV=test
│   │   ├── setup.sql                   # Phase 2: Creates the users table
│   │   └── migrate.js                  # Runs setup.sql against test or primary DB
│   ├── middleware/auth.js              # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js                     # POST /api/auth/register, /login, GET /api/auth/me
│   │   └── users.js                    # POST /api/users/avatar
│   ├── utils/validators.js             # Password/email validators & JWT generator
│   └── tests/
│       ├── jest.setup.js               # Forces NODE_ENV=test and loads .env
│       ├── unit/validators.test.js     # Phase 3: Jest Unit Tests (Happy + Sad path)
│       └── integration/auth.test.js    # Phase 3: Supertest Integration Tests (201 + 400)
└── frontend/
    ├── vite.config.js                  # Injects VITE_API_URL
    ├── jest.config.cjs                 # Jest + jsdom config for React Testing Library
    ├── .env.example                    # Env template (VITE_API_URL)
    └── src/
        ├── App.jsx                     # Main app shell (Login / Register / Profile)
        └── components/
            ├── Login.jsx               # Login form using axios
            ├── Register.jsx            # Registration form
            ├── Profile.jsx             # Profile + Avatar upload form
            └── __tests__/
                └── Login.test.jsx      # Phase 3: RTL test with jest.mock('axios')
```

---

## Phase 1: Deploy to Production (Lesson 10 Refresher)

### 1. Create Your Production PostgreSQL Database (Neon / Supabase / Render Postgres)
1. Create a new PostgreSQL database on **Neon** (recommended, free tier), **Supabase**, or **Render Postgres**.
2. Copy its connection string — this is your `DATABASE_URL`.

### 2. Push This Project to GitHub
```bash
git init
git add .
git commit -m "Initial full-stack app with tests and CI workflow"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 3. Deploy the Backend on Render (or Railway)
1. Create a new **Web Service** on Render connected to your GitHub repo.
2. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Add Environment Variables:
   - `DATABASE_URL` = your production Postgres URL
   - `JWT_SECRET` = any long random string (e.g., `super_secret_jwt_key_2026_random`)
   - `CLIENT_URL` = `*` (or your Vercel URL once deployed, e.g., `https://your-app.vercel.app`)
4. Deploy and test `https://<your-backend>.onrender.com/api/health` — it should return `{"status":"ok"}`.
   *(Note: `server.js` automatically runs `db/setup.sql` on startup so the `users` table is created automatically!)*

### 4. Deploy the Frontend on Vercel (or Netlify)
1. Import your GitHub repo on Vercel.
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
3. Add Environment Variable:
   - `VITE_API_URL` = `https://<your-backend>.onrender.com` *(no trailing slash)*
4. Deploy!

### 5. Phase 1 Checkpoint
Open your live Vercel URL and:
1. **Register** a new user
2. **Log in**
3. **Upload an avatar** image (PNG/JPG/WEBP/GIF) and verify it appears and stays after refreshing the page.

---

## Phase 2: Set Up the Test Database (Lesson 11)

1. In Neon / Supabase / Render Postgres, create a **brand-new separate database** named `<your_app>_test` (e.g., `devprofile_test`).
2. Copy `backend/.env.example` to `backend/.env` and fill in:
   ```env
   DATABASE_URL=postgresql://...your_prod_db...
   DATABASE_URL_TEST=postgresql://...your_test_db...
   JWT_SECRET=your_secret_key
   ```
3. Run the test migration script:
   ```bash
   npm run db:setup:test
   ```
4. Run all tests locally:
   ```bash
   npm test
   ```

---

## Phase 4: GitHub Actions CI/CD Gate

1. Go to your GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**.
2. Add these two secrets:
   - `DATABASE_URL_TEST` = your `<your_app>_test` Postgres connection URL
   - `JWT_SECRET` = your secret key string
3. Push to `main` (or click **Re-run all jobs** in the **Actions** tab).
4. Verify the workflow **CI Test Suite** turns **Green** (take **Screenshot #1** for your submission!).

---

## Phase 5: Branch Protection & The "Prove It" Moment

1. In GitHub: **Settings → Branches → Add branch protection rule** (or **Rules → Rulesets**).
   - **Branch name pattern:** `main`
   - Check **Require a pull request before merging**
   - Check **Require status checks to pass before merging**
   - Search and select **`Run Unit, Integration & Frontend Tests`**
   - Save changes.
2. Create a new branch:
   ```bash
   git checkout -b feature/add-testing
   ```
3. **Intentionally break something** — for example, open `backend/routes/auth.js` and change `SELECT id FROM users WHERE email = $1` to `SELECT id FROM non_existent_table WHERE email = $1` (or remove an `await` before `query(...)`).
4. Commit and push the broken code:
   ```bash
   git add .
   git commit -m "Test CI gate with intentional bug"
   git push -u origin feature/add-testing
   ```
5. Open a **Pull Request** from `feature/add-testing` → `main` on GitHub.
6. Wait ~30 seconds — GitHub Actions will fail with a **Red X** and the **Merge pull request** button will be **blocked/locked**. Take **Screenshot #2** for your submission!
7. Fix the bug in `backend/routes/auth.js`, commit, and push again:
   ```bash
   git add .
   git commit -m "Fix broken SQL query"
   git push
   ```
8. Watch GitHub Actions turn **Green**, the Merge button unlock, and after merging, Render & Vercel automatically deploy the verified code.
