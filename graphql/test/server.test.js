const assert = require("node:assert/strict");
const http = require("node:http");
const test = require("node:test");
const app = require("../server");

test("serves GraphQL queries and resolves student records", async (t) => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    }));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/graphql`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: "{ hello getStudent(id: 1) { name age } }" }),
    });
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.data.hello, "Welcome to GraphQL API");
    assert.equal(result.data.getStudent.name, "Amit");
});
