# 🎓 Projet Gestion des Formations

Application Web Full Stack permettant de gérer un catalogue de formations (consultation, création, modification et suppression), construite avec une architecture séparée **Laravel (API REST)** et **React + TypeScript (Frontend)**.

* **Étudiant :** Adil Farouk
* **Enseignant :** Pr. Nefdaoui Aymane
* **Année universitaire :** 2026/2027

---

## 🛠️ Stack Technique

| Couche | Technologies |
| :--- | :--- |
| **Backend** | PHP, Laravel, Eloquent ORM, API REST, CORS |
| **Base de données** | MySQL / MariaDB (via XAMPP) |
| **Frontend** | React, TypeScript, Vite, Bootstrap, CSS |
| **Versioning** | Git & GitHub (`main` / `dev` / `feature/*`) |

---

## 📁 Architecture du projet

```text
gestion-formations/
├── backend/                # API REST Laravel
│   ├── app/
│   │   ├── Http/Controllers/FormationController.php
│   │   └── Models/Formation.php
│   ├── config/cors.php
│   ├── database/migrations/
│   └── routes/             # api.php / web.php
└── frontend/               # Interface Web React + TypeScript
    ├── package.json
    └── src/
        ├── App.tsx
        └── App.css
```

---

## 🗄️ Modèle de données (`formations`)

| Colonne | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT` | Clé primaire auto-incrémentée |
| `nom` | `VARCHAR(255)` | Intitulé de la formation (obligatoire) |
| `description` | `TEXT` | Description détaillée (obligatoire) |
| `date_debut` | `DATE` | Date de début |
| `duree_heures` | `INT` | Durée en heures ($\ge 1$) |
| `prix` | `DECIMAL` | Prix de la formation ($\ge 0$) |
| `statut` | `ENUM` | `Planifiée`, `En cours` ou `Terminée` |

---

## 🚀 Installation et lancement en local

### 1. Cloner le dépôt

```powershell
git clone https://github.com/AdilFarouk/gestion-formations.git
cd gestion-formations
```

### 2. Lancer le Backend (`backend/`)

```powershell
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

L'API sera accessible sur : `http://127.0.0.1:8000`

### 3. Lancer le Frontend (`frontend/`)

Dans un second terminal :

```powershell
cd frontend
npm install
npm run dev
```

L'interface React sera accessible sur : `http://localhost:5173` (ou `5174` si le port est déjà occupé).

---

## 🌿 Organisation Git & GitHub

* **`main`** : version finale validée.
* **`dev`** : branche d'intégration.
* **`feature/backend-api-formations`** & **`feature/frontend-react`** : branches de développement fusionnées par Pull Requests vers `dev` puis `main`.