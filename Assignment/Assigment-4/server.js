const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const PORT = 3000;
const dataFile = path.join(__dirname, "requests.json");

app.use(express.json());
app.use(express.static(__dirname));

async function readRequests() {
    const data = await fs.readFile(dataFile, "utf8");
    return JSON.parse(data || "[]");
}

async function writeRequests(requests) {
    await fs.writeFile(dataFile, JSON.stringify(requests, null, 2));
}

function validateRequest(body) {
    const fields = ["studentName", "email", "category", "description", "priority"];
    return fields.every((field) => typeof body[field] === "string" && body[field].trim());
}

app.get("/api/requests", async (req, res) => {
    try {
        const requests = await readRequests();
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: "Could not read requests." });
    }
});

app.get("/api/requests/:id", async (req, res) => {
    try {
        const requests = await readRequests();
        const request = requests.find((item) => item.id === Number(req.params.id));
        if (!request) return res.status(404).json({ message: "Request not found." });
        res.json(request);
    } catch (error) {
        res.status(500).json({ message: "Could not read request." });
    }
});

app.post("/api/requests", async (req, res) => {
    if (!validateRequest(req.body)) {
        return res.status(400).json({ message: "All request fields are required." });
    }

    try {
        const requests = await readRequests();
        const newRequest = {
            id: requests.length ? Math.max(...requests.map((item) => item.id)) + 1 : 1,
            studentName: req.body.studentName.trim(),
            email: req.body.email.trim(),
            category: req.body.category.trim(),
            description: req.body.description.trim(),
            priority: req.body.priority.trim(),
            status: "Open",
            createdAt: new Date().toISOString()
        };
        requests.unshift(newRequest);
        await writeRequests(requests);
        res.status(201).json(newRequest);
    } catch (error) {
        res.status(500).json({ message: "Could not save request." });
    }
});

app.put("/api/requests/:id", async (req, res) => {
    if (!validateRequest(req.body)) {
        return res.status(400).json({ message: "All request fields are required." });
    }

    try {
        const requests = await readRequests();
        const index = requests.findIndex((item) => item.id === Number(req.params.id));
        if (index === -1) return res.status(404).json({ message: "Request not found." });

        requests[index] = {
            ...requests[index],
            studentName: req.body.studentName.trim(),
            email: req.body.email.trim(),
            category: req.body.category.trim(),
            description: req.body.description.trim(),
            priority: req.body.priority.trim(),
            status: req.body.status || requests[index].status
        };
        await writeRequests(requests);
        res.json(requests[index]);
    } catch (error) {
        res.status(500).json({ message: "Could not update request." });
    }
});

app.delete("/api/requests/:id", async (req, res) => {
    try {
        const requests = await readRequests();
        const index = requests.findIndex((item) => item.id === Number(req.params.id));
        if (index === -1) return res.status(404).json({ message: "Request not found." });

        const [deletedRequest] = requests.splice(index, 1);
        await writeRequests(requests);
        res.json({ message: "Request deleted.", request: deletedRequest });
    } catch (error) {
        res.status(500).json({ message: "Could not delete request." });
    }
});

app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
    console.log(`Campus Help Desk running at http://localhost:${PORT}`);
});
