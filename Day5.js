const EventEmitter = require("node:events");

const myEmitter = new EventEmitter();

myEmitter.on("greet", (name) => {
    console.log(`Hello, ${name}!`);
});

myEmitter.on("exit", (reason) => {
    console.log(reason ? `Program exited: ${reason}` : "Program exited.");
});

myEmitter.emit("greet", "Rajat");
myEmitter.emit("exit");
