const fs = require("node:fs");

console.log("Synchronous: start");

fs.readFile(__filename, "utf8", (error) => {
    if (error) {
        throw error;
    }

    console.log("I/O callback");
    // Inside an I/O callback, nextTick runs before the immediate and timer queues.
    process.nextTick(() => console.log("process.nextTick"));
    setTimeout(() => console.log("setTimeout"), 0);
    setImmediate(() => console.log("setImmediate"));
});

console.log("Synchronous: end");
