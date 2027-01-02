# Signalement Quartier

Application web (module DevOps) de signalement des problèmes de quartier (voirie, éclairage public, déchets, eau, etc.) et de suivi de leur traitement.

## Rôles

| Rôle | Missions |
|---|---|
| Citoyen | Créer, suivre et soutenir des signalements, commenter |
| Modérateur | Valider ou rejeter les signalements, modérer les contenus, gérer les doublons |
| Responsable | Affecter les signalements, définir priorités et délais, consulter les statistiques |
| Agent technique | Prendre en charge les interventions, mettre à jour leur statut, ajouter des photos |
| Administrateur | Gérer les utilisateurs, les catégories et les services |

## Architecture

| Composant | Technologie |
|---|---|
| Frontend | React (Vite), servi par Nginx |
| Backend | Node.js 22 / Express, authentification par JWT |
| Base de données | PostgreSQL |
| Conteneurisation | Docker et Docker Compose |

## Lancement rapide

Prérequis : Git et Docker Desktop (ou Docker Engine avec Compose).

```bash
git clone https://github.com/devteam-quartier/devteam-signalement-quartier-.git
cd devteam-signalement-quartier-
docker compose --env-file .env.demo -f docker-compose.hub.yml up -d
```

Ouvrir ensuite http://localhost:5173 (API sur le port 5000).

Pour arrêter l'application :

```bash
docker compose --env-file .env.demo -f docker-compose.hub.yml down
```

## Images Docker

- [zahraradjeb/signalement-backend:v1.0](https://hub.docker.com/r/zahraradjeb/signalement-backend)
- [zahraradjeb/signalement-frontend:v1.0](https://hub.docker.com/r/zahraradjeb/signalement-frontend)

## Comptes de démonstration

Ce sont des **utilisateurs de test fictifs**, définis dans [`database/zz_comptes_demo.sql`](database/zz_comptes_demo.sql).

En lançant le projet avec la commande ci-dessus, vous obtenez une **base neuve et locale**, distincte de celle de l'équipe. Les données de l'équipe ne sont pas partagées. Le script crée ces comptes au premier démarrage et enregistre les mots de passe **hachés** (bcrypt) dans la base.

Mot de passe commun des comptes de test : `Demo1234!`

| Rôle | E-mail |
|---|---|
| Administrateur | admin@example.com |
| Modérateur | moderateur@example.com |
| Responsable | responsable@example.com |
| Agent technique | agent@example.com |

Pour un compte citoyen, utiliser l'inscription.

> Ces comptes sont réservés à la démonstration et ne doivent pas être utilisés en production.

## Variables d'environnement

| Variable | Description |
|---|---|
| `POSTGRES_DB` | Nom de la base |
| `POSTGRES_USER` | Utilisateur PostgreSQL |
| `DB_PASSWORD` | Mot de passe PostgreSQL |
| `DATABASE_URL` | Adresse de connexion utilisée par le backend |
| `JWT_SECRET` | Clé de signature des jetons |

Le fichier `.env.demo` contient des valeurs de démonstration. Les vrais secrets ne doivent jamais être ajoutés au dépôt.

## Développement

Travailler à partir de la branche `develop`.

Avec Docker (copier d'abord `.env.example` en `.env` et le compléter) :

```bash
docker compose up -d --build
```

Sans Docker :

```bash
# Frontend
cd frontend
npm install
npm run dev
```

```bash
# Backend (autre terminal, Windows)
cd backend
copy ..\.env.example .env
npm install
npm run dev
```

Frontend : http://localhost:5173 · API : http://localhost:5000 · État de l'API : http://localhost:5000/api/health

## Intégration et déploiement continus (GitHub Actions)

**CI** (`ci.yml`) : à chaque push ou pull request sur `develop` et `main`.

- Backend : installation et tests
- Frontend : installation, analyse statique (lint) et build
- Docker : démarrage avec Docker Compose et vérification du healthcheck

**CD** (`cd.yml`) : à chaque push sur `develop`, ou manuellement.

- Mêmes vérifications
- Publication des images sur GitHub Container Registry (`ghcr.io`) et sur Docker Hub, avec les tags `latest` et l'identifiant du commit
- Déploiement automatique sur Render (backend et frontend) au moyen de Deploy Hooks

## Organisation Git

Le développement se fait sur des branches dédiées (`feature/...`, `fix/...`), avec les branches `develop` et `main`.

## Sauvegarde de la base de données

Avec Docker démarré, depuis la racine du projet (PowerShell) :

```powershell
powershell -ExecutionPolicy Bypass -File scripts\backup.ps1
```

Le script lit l'adresse Neon dans `.env` et crée une copie dans `backups/`. Ce dossier contient des données personnelles : il ne doit pas être envoyé sur GitHub. Les photos envoyées par les utilisateurs ne sont pas incluses.

## Documentation

- [Guide du modérateur](docs/moderateur.md)
- [Spécification de l'API (OpenAPI)](docs/openapi.yaml), à ouvrir dans https://editor.swagger.io

## Structure du projet

```
.github/workflows/   Pipelines CI (ci.yml) et CD (cd.yml)
backend/             API
frontend/            Interface web
database/            Scripts d'initialisation de la base
docs/                Documentation
```
## Journaux

Le backend affiche chaque requête (date, méthode, adresse, code et durée) :

```bash
docker compose logs -f backend
```

Avec la version Docker Hub, les images `v1.0` ne contiennent pas encore ces journaux.

## Équipe

Chaque membre a travaillé sur un acteur de l'application, dans sa propre branche.

| Membre | Acteur | Branche |
|---|---|---|
| Radjeb Zahra | Responsable | `feature/responsable` |
| Mazouzi Celia | Modérateur | `feature/moderateur` |
| Hadji Imen | Agent technique | `feature/agent-technique` |
| Naccerddine Manel | Citoyen | `feature/citoyen` |
| Mouhammedi Mounia | Administrateur | `feature/admin` |