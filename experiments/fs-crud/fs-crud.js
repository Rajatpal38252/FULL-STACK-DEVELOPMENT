const fs = require("node:fs/promises");

async function createFile(filePath, contents = "") {
    await fs.writeFile(filePath, contents, { encoding: "utf8", flag: "wx" });
}

async function readFile(filePath) {
    return fs.readFile(filePath, "utf8");
}

async function updateFile(filePath, contents) {
    await fs.access(filePath);
    await fs.writeFile(filePath, contents, "utf8");
}

async function deleteFile(filePath) {
    await fs.unlink(filePath);
}

module.exports = { createFile, readFile, updateFile, deleteFile };
