# Lesson 10 & 11 Activity Submission

**Student Name:** [Your Full Name]  
**Course / Section:** Web Development  
**Submission Date:** [Date]

---

## 1. Live Deployed Application Links

- **Frontend (Vercel / Netlify):** `https://your-frontend.vercel.app`
- **Backend (Render / Railway):** `https://your-backend.onrender.com`
- **Backend Health Check:** `https://your-backend.onrender.com/api/health`
- **GitHub Repository:** `https://github.com/your-username/your-repo`

---

## 2. Green GitHub Actions Workflow Screenshot

*(Insert screenshot of your GitHub Actions tab showing the green checkmark on `CI Test Suite` — `Run Unit, Integration & Frontend Tests` passing.)*

---

## 3. Failed Pull Request Screenshot (Red X & Blocked Merge)

*(Insert screenshot of your Pull Request from `feature/add-testing` to `main` showing the failed CI check with a Red X and the locked/disabled Merge button.)*

---

## 4. Reflection Paragraph (3–4 Sentences)

Running automated tests against a production database is dangerous because test suites frequently insert dummy records, mutate rows, or truncate tables to reset state, which can permanently corrupt or wipe out real user data. Isolating tests in a dedicated test database (`DATABASE_URL_TEST`) guarantees repeatable test runs while keeping live customer records completely untouched. Combined with GitHub's Branch Protection rules requiring the CI test suite to pass before merging into `main`, our intentionally broken backend query was automatically caught and blocked at the Pull Request stage. Because the broken code could never be merged, Render and Vercel never triggered a faulty deployment, saving live users from hitting a `500 Internal Server Error` in production.
