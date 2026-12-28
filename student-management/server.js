require("dotenv").config();

const mongoose = require("mongoose");
const { createApp } = require("./app");

async function startServer() {
    const mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
        throw new Error("MONGODB_URI is required. Copy .env.example to .env and configure it.");
    }

    await mongoose.connect(mongoUri);
    const port = Number(process.env.PORT) || 5000;
    const server = createApp().listen(port, () => {
        console.log(`Student API is listening on port ${port}.`);
    });

    const close = async () => {
        await new Promise((resolve) => server.close(resolve));
        await mongoose.disconnect();
    };
    process.once("SIGINT", close);
    process.once("SIGTERM", close);
}

startServer().catch(async (error) => {
    console.error("Unable to start the Student API:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
});
