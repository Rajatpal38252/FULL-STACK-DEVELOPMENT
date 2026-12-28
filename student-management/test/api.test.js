const assert = require("node:assert/strict");
const http = require("node:http");
const test = require("node:test");
const { createApp } = require("../app");

function createFakeStudentModel() {
    let records = [];
    let nextId = 1;

    return {
        find() {
            return { sort: async () => [...records] };
        },
        async create(data) {
            const record = { ...data, _id: String(nextId++), createdAt: new Date().toISOString() };
            records.push(record);
            return record;
        },
        async findByIdAndUpdate(id, update) {
            const record = records.find((student) => student._id === id);
            if (!record) {
                return null;
            }
            Object.assign(record, update.$set);
            return record;
        },
        async findByIdAndDelete(id) {
            const index = records.findIndex((student) => student._id === id);
            return index < 0 ? null : records.splice(index, 1)[0];
        },
    };
}

test("student API validates input and supports POST, GET, PUT, and DELETE", async (t) => {
    const server = http.createServer(createApp({ StudentModel: createFakeStudentModel() }));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    }));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    const invalid = await fetch(`${baseUrl}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "A" }),
    });
    assert.equal(invalid.status, 400);

    const createdResponse = await fetch(`${baseUrl}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: "Aarav Sharma",
            rollNumber: "FSD-001",
            course: "CSE",
            age: 21,
            email: "aarav@example.edu",
        }),
    });
    assert.equal(createdResponse.status, 201);
    const created = await createdResponse.json();

    const listedResponse = await fetch(`${baseUrl}/students`);
    assert.equal(listedResponse.status, 200);
    assert.equal((await listedResponse.json()).length, 1);

    const updatedResponse = await fetch(`${baseUrl}/students/${created._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ age: 22 }),
    });
    assert.equal(updatedResponse.status, 200);
    assert.equal((await updatedResponse.json()).age, 22);

    const deletedResponse = await fetch(`${baseUrl}/students/${created._id}`, { method: "DELETE" });
    assert.equal(deletedResponse.status, 200);
    assert.equal((await deletedResponse.json()).student._id, created._id);

    const missingResponse = await fetch(`${baseUrl}/students/${created._id}`, { method: "DELETE" });
    assert.equal(missingResponse.status, 404);
});
