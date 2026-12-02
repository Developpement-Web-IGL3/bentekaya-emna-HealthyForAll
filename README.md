# Healthy for All

Application de repas thérapeutiques livrés chaque semaine (Tunisie). Une personne suivant un régime strict (diabète, cardiaque, rénal, grossesse, post-partum…) choisit son profil et son budget hebdomadaire, puis compose sa semaine de repas (petit-déjeuner, déjeuner, dîner, collation) parmi des plats compatibles. L'application vérifie le respect du régime et du budget avant la commande.

Projet individuel du module **Développement Angular**.

## Architecture

| Partie | Technologies |
|---|---|
| Frontend | Angular 21, SCSS, servi par Nginx |
| API REST | FastAPI (Python 3.12), documentée avec Swagger UI |
| Base de données | PostgreSQL 16 |
| Déploiement | Docker, Docker Compose |

## Structure du dépôt

```
├── README.md
├── docker-compose.yml      (à venir)
├── .env.example            (à venir)
├── frontend/               application Angular + Dockerfile
├── backend/                API FastAPI + Dockerfile
├── docs/                   plan d'exécution, cahier des charges, maquettes, conception
├── rapport/                rapport (PDF)
└── presentation/           support de soutenance
```

## Prérequis

- Docker Desktop (avec Docker Compose)

## Lancement

> En cours de mise en place : la commande ci-dessous fonctionnera une fois la conteneurisation terminée.

```bash
docker compose up --build
```

## URL d'accès

| Service | URL |
|---|---|
| Application | http://localhost:4200 |
| API | http://localhost:5000/api |
| Swagger UI | http://localhost:5000/swagger |

## Documentation de l'API

Capture de Swagger UI : à venir.

## Suivi du projet

- Plan d'exécution : [docs/plan-execution.md](docs/plan-execution.md)
- Kanban : GitHub Projects « Suivi du projet - Healthy for All » (à créer)

## Sources

- [Documentation Angular](https://angular.dev)
- [Documentation FastAPI](https://fastapi.tiangolo.com)
- Polices : [Bricolage Grotesque et Inter](https://fonts.google.com) (Google Fonts)
- Aide à la conception et au code : Claude Code (Anthropic), utilisé comme assistant ; chaque partie du code a été relue et comprise.
