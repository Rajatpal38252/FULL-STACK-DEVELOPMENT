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
| 7 | MongoDB setup | Configure `student-management/.env` from `.env.example`, then run `npm run db:setup` from `student-management/`. This creates `studentDB.students` if absent and leaves existing collections/data untouched. |
| 8 | MongoDB CRUD | With MongoDB available and configured, run `npm run db:crud` from `student-management/`. Five uniquely tagged sample records are inserted, queried with `$gt`, updated with `$set`, and deleted. Remaining records from that run are cleaned up by their unique run ID. |
| 9 | Express + MongoDB REST API | Start MongoDB, then run `npm start` from `student-management/`. API routes are documented below. |
| 10 | GitHub submission | This README documents the experiments, setup, routes, and execution commands. Root and application `.gitignore` files exclude local secrets and generated dependencies. |
| 11 | Dockerization | From `student-management/`, run `docker compose up --build`; the app is on `http://localhost:5000` and MongoDB data is stored in the named `studentdb-data` volume. Use `docker compose down` to stop the services. |
| 12 | Student Management System | Start MongoDB, then run `npm run dev:server` and `npm run dev:client` in separate terminals in `student-management/`. The React app supports adding, listing, editing, and deleting students with validation and loading/error states. A Render Blueprint is provided at [`render.yaml`](./render.yaml). |

## Integrated application setup

In PowerShell:

```powershell
Set-Location student-management
npm install
Copy-Item .env.example .env
```

Edit `.env` only on your machine. The default URI uses a local MongoDB server and database name `studentDB`. For MongoDB Atlas, set `MONGODB_URI` to the connection URI from your own Atlas project; do not commit it. The `students` collection is created safely by `npm run db:setup` or when the first student is inserted.

MongoDB database names that differ only by letter case can collide on a local Windows data directory. If setup reports that `studentdb` already exists while creating `studentDB`, it leaves the existing database untouched. Use a separate MongoDB instance or an Atlas database named exactly `studentDB`; do not drop or rename the existing database to work around the conflict.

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
