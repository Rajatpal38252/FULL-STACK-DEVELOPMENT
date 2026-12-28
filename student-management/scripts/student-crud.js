require("dotenv").config();

const { randomUUID } = require("node:crypto");
const mongoose = require("mongoose");
const Student = require("../student.model");

async function runCrudExperiment() {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        throw new Error("MONGODB_URI is required. Copy .env.example to .env and configure it.");
    }

    await mongoose.connect(mongoUri);
    // This marker scopes every query and cleanup to records created by this run.
    const experimentRunId = `exp8-${randomUUID()}`;
    const rollToken = randomUUID().slice(0, 8);
    const records = [
        { name: "Aarav Sharma", rollNumber: `WS8-${rollToken}-1`, course: "CSE", age: 19, email: "aarav@example.edu" },
        { name: "Diya Patel", rollNumber: `WS8-${rollToken}-2`, course: "IT", age: 21, email: "diya@example.edu" },
        { name: "Kabir Singh", rollNumber: `WS8-${rollToken}-3`, course: "CSE", age: 22, email: "kabir@example.edu" },
        { name: "Meera Rao", rollNumber: `WS8-${rollToken}-4`, course: "ECE", age: 23, email: "meera@example.edu" },
        { name: "Ishaan Das", rollNumber: `WS8-${rollToken}-5`, course: "IT", age: 20, email: "ishaan@example.edu" },
    ].map((record) => ({ ...record, experimentRunId }));

    try {
        const inserted = await Student.insertMany(records);
        console.log(`Inserted ${inserted.length} isolated sample students.`);

        const olderThanTwenty = await Student.find({
            experimentRunId,
            age: { $gt: 20 },
        }).select("name age");
        console.log(`Found ${olderThanTwenty.length} students older than 20.`);

        const updated = await Student.updateOne(
            { experimentRunId, rollNumber: records[0].rollNumber },
            { $set: { age: 20 } },
        );
        console.log(`Updated one sample student's age: ${updated.modifiedCount === 1}.`);

        const deleted = await Student.deleteOne({
            experimentRunId,
            rollNumber: records[4].rollNumber,
        });
        console.log(`Deleted one sample student: ${deleted.deletedCount === 1}.`);
    } finally {
        const cleanup = await Student.deleteMany({ experimentRunId });
        console.log(`Removed ${cleanup.deletedCount} remaining experiment-only records.`);
    }
}

runCrudExperiment()
    .catch((error) => {
        console.error("MongoDB CRUD experiment failed:", error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
