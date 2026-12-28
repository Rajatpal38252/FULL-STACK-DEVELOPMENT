const express = require("express");
const path = require("node:path");
const Student = require("./student.model");
const { validateStudentInput } = require("./validation");

function asyncRoute(handler) {
    return (request, response, next) => {
        Promise.resolve(handler(request, response, next)).catch(next);
    };
}

function createApp({ StudentModel = Student } = {}) {
    const app = express();
    app.use(express.json({ limit: "32kb" }));

    app.get("/health", (request, response) => {
        response.json({ status: "ok" });
    });

    app.get("/students", asyncRoute(async (request, response) => {
        const students = await StudentModel.find().sort({ createdAt: -1 });
        response.json(students);
    }));

    app.post("/students", asyncRoute(async (request, response, next) => {
        const { data, errors } = validateStudentInput(request.body);
        if (errors.length > 0) {
            return response.status(400).json({ errors });
        }

        try {
            const student = await StudentModel.create(data);
            return response.status(201).json(student);
        } catch (error) {
            if (error.code === 11000) {
                return response.status(409).json({ message: "A student with that roll number already exists." });
            }
            return next(error);
        }
    }));

    app.put("/students/:id", asyncRoute(async (request, response, next) => {
        const { data, errors } = validateStudentInput(request.body, { partial: true });
        if (errors.length > 0) {
            return response.status(400).json({ errors });
        }

        try {
            const student = await StudentModel.findByIdAndUpdate(
                request.params.id,
                { $set: data },
                { new: true, runValidators: true },
            );
            if (!student) {
                return response.status(404).json({ message: "Student not found." });
            }
            return response.json(student);
        } catch (error) {
            if (error.code === 11000) {
                return response.status(409).json({ message: "A student with that roll number already exists." });
            }
            return next(error);
        }
    }));

    app.delete("/students/:id", asyncRoute(async (request, response) => {
        const student = await StudentModel.findByIdAndDelete(request.params.id);
        if (!student) {
            return response.status(404).json({ message: "Student not found." });
        }
        response.json({ message: "Student deleted.", student });
    }));

    const clientDist = path.join(__dirname, "client-dist");
    app.use(express.static(clientDist));
    app.use((request, response, next) => {
        if (request.method !== "GET" || request.path.startsWith("/students")) {
            return next();
        }
        response.sendFile(path.join(clientDist, "index.html"), (error) => {
            if (error) {
                next();
            }
        });
    });
    app.use((request, response) => {
        response.status(404).json({ message: "Route not found." });
    });

    app.use((error, request, response, next) => {
        if (response.headersSent) {
            return next(error);
        }
        if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
            return response.status(400).json({ message: "Request body must contain valid JSON." });
        }
        if (error.name === "ValidationError") {
            return response.status(400).json({ message: "Student data failed validation." });
        }
        if (error.name === "CastError") {
            return response.status(400).json({ message: "Invalid student ID." });
        }
        console.error("Request failed:", error);
        return response.status(500).json({ message: "An unexpected server error occurred." });
    });

    return app;
}

module.exports = { createApp };
