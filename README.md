# Spy Cats Agency — Frontend

Frontend for the **DevelopsToday** test assignment.  
Built with **Next.js (App Router) + TailwindCSS**.

---

## Quickstart

```bash
cd frontend
npm install

# configure environment
cp .env.local.example .env.local

# .env.local:
NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000/api
NEXT_PUBLIC_CATAPI_KEY=optional

npm run dev
# open http://localhost:3000
```

---

## Features

- Spy Cats dashboard
  - List all cats (with photo preview by breed via TheCatAPI)
  - Add new cat (name, years of experience, breed, salary)
  - Update salary inline in the table
  - Delete cat
- Clean dark UI styled with TailwindCSS
- Graceful error handling (backend validation errors)
- Client-side caching of breed images

---

## Tech stack

- Next.js 14 (App Router)
- TailwindCSS (v4-compatible setup with `@tailwindcss/postcss`)
- React hooks
- Simple API client (`src/lib/api.ts`)
- TheCatAPI integration (`src/lib/catImages.ts`)

---

## Project structure

```
src/
 ├─ app/
 │   ├─ layout.tsx
 │   ├─ page.tsx
 │   └─ globals.css
 ├─ components/
 │   └─ CatForm.tsx
 └─ lib/
     ├─ api.ts
     └─ catImages.ts
```

---

## Notes

- Backend must run at `http://127.0.0.1:8000/api`.
- If TheCatAPI rate limits, set `NEXT_PUBLIC_CATAPI_KEY` in `.env.local`.
- Only **Spy Cats CRUD** implemented on the frontend (as per task). Missions/Targets are backend-only.
