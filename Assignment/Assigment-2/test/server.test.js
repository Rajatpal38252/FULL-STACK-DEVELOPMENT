const assert = require("node:assert/strict");
const http = require("node:http");
const test = require("node:test");
const app = require("../server");

test("supports product GET, POST, PUT, and DELETE routes", async (t) => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    }));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    const createdResponse = await fetch(`${baseUrl}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Test product", price: 10, category: "Test" }),
    });
    assert.equal(createdResponse.status, 201);
    const created = await createdResponse.json();

    const readResponse = await fetch(`${baseUrl}/products/${created.id}`);
    assert.equal(readResponse.status, 200);
    assert.equal((await readResponse.json()).name, "Test product");

    const updatedResponse = await fetch(`${baseUrl}/products/${created.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ price: 20 }),
    });
    assert.equal(updatedResponse.status, 200);
    assert.equal((await updatedResponse.json()).price, 20);

    const deletedResponse = await fetch(`${baseUrl}/products/${created.id}`, { method: "DELETE" });
    assert.equal(deletedResponse.status, 200);
    assert.equal((await deletedResponse.json()).product.id, created.id);
});
