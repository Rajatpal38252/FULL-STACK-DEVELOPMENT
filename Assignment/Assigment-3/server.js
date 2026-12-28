const express = require("express");
const fs = require("node:fs/promises");
const path = require("node:path");

const app = express();

const pages = new Map([
    ["/", "index.html"],
    ["/about", "about.html"],
    ["/contact", "contact.html"],
]);

for (const [route, fileName] of pages) {
    app.get(route, async (request, response, next) => {
        try {
            const html = await fs.readFile(path.join(__dirname, fileName), "utf8");
            response.type("html").send(html);
        } catch (error) {
            next(error);
        }
    });
}

app.use(express.static(__dirname));
app.use((request, response) => {
    response.status(404).type("text").send("Page not found.");
});

app.use((error, request, response, next) => {
    console.error(error);
    if (response.headersSent) {
        return next(error);
    }
    response.status(500).type("text").send("Unable to load the requested page.");
});

if (require.main === module) {
    const port = Number(process.env.PORT) || 4000;
    app.listen(port, () => {
        console.log(`Portfolio running at http://localhost:${port}`);
    });
}

module.exports = app;