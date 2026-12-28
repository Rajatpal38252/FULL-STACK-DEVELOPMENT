
import http from "node:http";
import { pathToFileURL } from "node:url";

const server = http.createServer((request, response) => {
    response.writeHead(200, {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Experiment": "HTTP server",
    });
    response.end("Hello World");
});

const port = Number(process.env.PORT) || 3000;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    server.listen(port, () => {
        console.log(`HTTP server is running on port ${port}`);
    });
}

export default server;