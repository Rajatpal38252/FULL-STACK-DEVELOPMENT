const assert = require("node:assert/strict");
const http = require("node:http");
const test = require("node:test");
const app = require("../server");

test("serves separate home, about, and contact pages and returns 404 for unknown routes", async (t) => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    }));

    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    for (const [route, expectedTitle] of [
        ["/", "Rajat Kumar | Portfolio"],
        ["/about", "About | Rajat Kumar"],
        ["/contact", "Contact | Rajat Kumar"],
    ]) {
        const response = await fetch(`${baseUrl}${route}`);
        assert.equal(response.status, 200);
        assert.match(response.headers.get("content-type"), /text\/html/);
        assert.ok((await response.text()).includes(expectedTitle));
    }

    const missingPage = await fetch(`${baseUrl}/missing`);
    assert.equal(missingPage.status, 404);
});
