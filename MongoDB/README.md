# MongoDB Workshop Exercises

The integrated examples use the exact database name `studentDB` and collection name `students`. Configure a local MongoDB connection or MongoDB Atlas URI through `student-management/.env`; never place credentials in source files or commit `.env`.

## Setup

1. Start MongoDB Community Server, or create an Atlas cluster and database user.
2. In `student-management/`, copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to a local URI such as `mongodb://127.0.0.1:27017/studentDB`, or to your private Atlas URI.
4. Run `npm install`, then `npm run db:setup`.

The setup checks whether `students` exists before creating it. It does not drop databases, collections, or existing student records.

On Windows, a local MongoDB data directory may not allow both `studentdb` and `studentDB` because the names differ only by case. If the setup command reports this collision, it leaves the existing database untouched. Use a separate MongoDB server or an Atlas database named `studentDB`; do not drop or rename the existing database.

### Safe local resolution for a case-only collision

This workspace's existing MongoDB server has `studentdb`. To keep it unchanged and use the exact `studentDB` name, start a second local server with its own ignored data directory and port. In one PowerShell terminal from `student-management/`:

```powershell
New-Item -ItemType Directory -Force .local-mongo-data
& "C:\Program Files\MongoDB\Server\9.0\bin\mongod.exe" --dbpath "$PWD\.local-mongo-data" --port 27018 --bind_ip 127.0.0.1
```

Use a second terminal and set the application URI in the local `.env` to `mongodb://127.0.0.1:27018/studentDB`. The executable path may need to match the installed MongoDB version. This creates a separate database instance; it does not rename, copy, or delete anything in the existing `studentdb`.

To confirm setup, connect with `mongosh "mongodb://127.0.0.1:27018/studentDB"` and run `db.getCollectionNames()`. The expected collection is `students`.

The verification instance for this workspace was started with MongoDB 9.0.8 and kept separate from the existing service on port 27017. Its data directory is `student-management/.local-mongo-data/`, which is ignored by Git. Set `MONGODB_URI=mongodb://127.0.0.1:27018/studentDB` in your local `.env` while using that instance.

## CRUD experiment

Run `npm run db:crud` from `student-management/`. The script uses a unique run identifier so it cannot update or delete existing students:

- inserts five sample records;
- queries only that run's records using `{ age: { $gt: 20 } }`;
- updates one sample age with `$set`;
- deletes one sample record;
- removes only the remaining records with the same experiment run identifier.

The application uses the same Mongoose `Student` model and collection for the REST API and React interface. See the repository [README](../README.md) for all API routes, test commands, Docker usage, and deployment configuration.
