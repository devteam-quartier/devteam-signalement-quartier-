# Signalement des problèmes du quartier

Application web de signalement des problèmes du quartier (module DevOps).

## Technologies

React (Vite), Node.js / Express, PostgreSQL, Docker, GitHub Actions

## Lancer le projet

```bash
git clone <URL_DU_DEPOT>
cd devteam-signalement-quartier-
git checkout develop
```

Frontend :

```bash
cd frontend
npm install
npm run dev
```

Backend (dans un autre terminal) :

```bash
cd backend
copy ..\.env.example .env
npm install
npm run dev
```

Frontend : http://localhost:5173 · API : http://localhost:5000
