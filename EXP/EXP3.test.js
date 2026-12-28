import assert from "node:assert/strict";
import test from "node:test";
import server from "./EXP3.js";

test("returns Hello World with a success status and HTTP headers", async (t) => {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    t.after(() => new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    }));

    const response = await fetch(`http://127.0.0.1:${server.address().port}/`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /text\/plain/);
    assert.equal(response.headers.get("x-experiment"), "HTTP server");
    assert.equal(await response.text(), "Hello World");
});
