# FSD Workshop-I — Course 25VA351

This repository contains the practical exercises and a full-stack Student Management System. Existing practice and assignment folders are kept intact; the integrated React/Express/MongoDB application is in [`student-management/`](./student-management/).

## Requirements

- Node.js 20 or newer and npm
- MongoDB Community Server locally, MongoDB Atlas, or Docker Compose for the integrated application
- Docker Desktop only for the Docker experiment

## Experiments

| No. | Experiment | Implementation and run instructions |
|---:|---|---|
| 1 | Node.js events and event loop | Run `node Day5.js` for `greet`/`exit`, `node Program2.js` for the Node EventEmitter-backed button events, and `node EventLoop.js` for next-tick, timer, and immediate scheduling. |
| 2 | File System CRUD | Run `node --test experiments/fs-crud/fs-crud.test.js`. The test creates and removes files only inside its own temporary directory. |
| 3 | HTTP server | Run `node EXP/EXP3.js`, then open `http://localhost:3000`; it responds with `Hello World`, status 200, and HTTP headers. |
| 4 | GraphQL API | In `graphql/`, run `npm install` and `npm start`; open `http://localhost:3000/graphql`. Example query: `{ getStudents { id name age } }`. |
| 5 | HTTP routing | In `Assignment/Assigment-2/`, run `npm install` and `npm start`. The product API demonstrates GET, POST, PUT, and DELETE routes at `/products`. |
| 6 | Express HTML routes | In `Assignment/Assigment-3/`, run `npm install`, `npm test`, and `npm start`; visit `/`, `/about`, and `/contact`. Each route reads a separate HTML file using `fs`. |
| 7 | MongoDB setup | Configure `student-management/.env` from `.env.example`, then run `npm run db:setup` from `student-management/`. The exact `studentDB.students` collection was verified in an isolated local instance; the pre-existing `studentdb` was left untouched. |
| 8 | MongoDB CRUD | With MongoDB available and configured, run `npm run db:crud` from `student-management/`. Five uniquely tagged sample records are inserted, queried with `$gt`, updated with `$set`, and deleted. Remaining records from that run are cleaned up by their unique run ID. |
| 9 | Express + MongoDB REST API | Start MongoDB, then run `npm start` from `student-management/`. API routes are documented below. |
| 10 | GitHub submission | This README documents the experiments, setup, routes, and execution commands. Root and application `.gitignore` files exclude local secrets and generated dependencies. |
| 11 | Dockerization | Dockerfile, `.dockerignore`, and Compose configuration are present. Docker Desktop/CLI and WSL 2 are not installed on the audited machine, so image build and container execution remain unverified. Windows setup guidance is below. |
| 12 | Student Management System | The React/Express/MongoDB application and all four CRUD routes were verified against the isolated `studentDB`. Docker deployment and Render deployment remain pending. A Render Blueprint is provided at [`render.yaml`](./render.yaml). |

## Integrated application setup

In PowerShell:

```powershell
Set-Location student-management
npm install
Copy-Item .env.example .env
```

Edit `.env` only on your machine. The default URI uses a local MongoDB server and database name `studentDB`. For MongoDB Atlas, set `MONGODB_URI` to the connection URI from your own Atlas project; do not commit it. The `students` collection is created safely by `npm run db:setup` or when the first student is inserted.

MongoDB database names that differ only by letter case can collide on a local Windows data directory. If setup reports that `studentdb` already exists while creating `studentDB`, it leaves the existing database untouched. Use a separate MongoDB instance or an Atlas database named exactly `studentDB`; do not drop or rename the existing database to work around the conflict.

For this workspace's safe local workaround, the instructions in [`MongoDB/README.md`](./MongoDB/README.md) start a second MongoDB process on port 27018 with an isolated, ignored data directory. This does not migrate or alter `studentdb`.

The isolated local database created for verification is stored under `student-management/.local-mongo-data/` (ignored by Git). Start the second MongoDB process with the documented command, then set the local `.env` URI to `mongodb://127.0.0.1:27018/studentDB`. The original MongoDB service on port 27017 and its `studentdb` records were not changed.

Run the backend and frontend during development in two terminals:

```powershell
npm run dev:server
npm run dev:client
```

Vite serves the frontend on its local development URL and proxies `/students` requests to the backend on port 5000. For a production build, run `npm run build`; the Express server serves the generated client from `client-dist/`.

## REST API

All endpoints use JSON. Student fields are `name`, `rollNumber`, `course`, `age`, and `email`; `rollNumber` must be unique.

| Method | Path | Purpose | Success response |
|---|---|---|---|
| `POST` | `/students` | Create a student; all fields required | `201 Created` with the student |
| `GET` | `/students` | List students | `200 OK` with an array |
| `PUT` | `/students/:id` | Update one or more student fields | `200 OK` with the updated student |
| `DELETE` | `/students/:id` | Delete a student | `200 OK` with a confirmation |
| `GET` | `/health` | Check application process health | `200 OK` |

Invalid input returns `400`, a duplicate roll number returns `409`, a missing record returns `404`, and unexpected server errors return `500`.

Example create request:

```json
{
  "name": "Aarav Sharma",
  "rollNumber": "FSD-001",
  "course": "CSE",
  "age": 21,
  "email": "aarav@example.edu"
}
```

## Tests

Run the isolated tests from their respective directories:

```powershell
node --test experiments/fs-crud/fs-crud.test.js
Set-Location Assignment/Assigment-3; npm test
Set-Location ../../student-management; npm test; npm run build
```

The REST API test uses an in-memory model so the HTTP methods and validation can be checked without modifying a real database. The MongoDB setup/CRUD scripts require a running local MongoDB or reachable Atlas deployment.

## Docker and Render

The Compose setup starts a local MongoDB container and the application, using a persistent named database volume. No MongoDB credentials are configured or committed in this repository. For Render, deploy the Blueprint and set the `MONGODB_URI` environment variable in the Render dashboard to a MongoDB Atlas database URI. Render deployment remains pending until account access and a live service URL are available and verified.

### Docker on Windows

Docker was not available during this verification: Docker Desktop, Docker CLI, and WSL 2 are absent. Install WSL 2 from an elevated PowerShell terminal with `wsl --install`, restart Windows if prompted, then install Docker Desktop from [Docker's official Windows installation guide](https://docs.docker.com/desktop/setup/install/windows-install/). Start Docker Desktop with the WSL 2 engine enabled and verify `docker version`, `docker compose version`, and `docker info` before running the Compose commands above. No Docker build or container run is claimed until these checks pass.

### Render deployment status

The Blueprint uses the `student-management/` service root, `npm ci && npm run build`, `npm start`, and `/health`. `MONGODB_URI` is intentionally declared with `sync: false`; configure the Atlas URI in Render's environment settings and do not commit it. The Render account was not authenticated in this session, so no service or live URL has been created or verified.

## Verification record — 2026-12-28

- The existing local database name `studentdb` and its `students` collection were confirmed using metadata-only queries. No records were read, renamed, migrated, or deleted.
- A second MongoDB 9.0.8 process used a separate data directory and port 27018. It created the exact `studentDB` database and `students` collection; the CRUD exercise inserted five isolated samples, queried three older than 20, updated an age, deleted one, and cleaned up the remaining run-tagged samples.
- The production React build and live API health, page serving, POST, GET, PUT, and DELETE checks passed against that isolated `studentDB`.
- Docker build/run and Render deployment remain pending for the environment and account reasons above.
