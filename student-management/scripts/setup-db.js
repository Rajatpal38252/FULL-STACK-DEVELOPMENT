require("dotenv").config();

const mongoose = require("mongoose");
const Student = require("../student.model");

async function setupDatabase() {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        throw new Error("MONGODB_URI is required. Copy .env.example to .env and configure it.");
    }

    await mongoose.connect(mongoUri);
    const collectionExists = await mongoose.connection.db
        .listCollections({ name: "students" }, { nameOnly: true })
        .hasNext();

    if (collectionExists) {
        console.log("The students collection already exists; existing data was left unchanged.");
    } else {
        await Student.createCollection();
        console.log(`Created the students collection in ${mongoose.connection.name}.`);
    }
}

setupDatabase()
    .catch((error) => {
        if (/different case/i.test(error.message)) {
            console.error("MongoDB refused studentDB because a database with a case-only name variant already exists. The existing database was left untouched; use a separate MongoDB instance or Atlas deployment.");
        } else {
            console.error("Database setup failed:", error.message);
        }
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
