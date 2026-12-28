const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createFile, deleteFile, readFile, updateFile } = require("./fs-crud");

test("creates, reads, updates, and deletes files inside an isolated test directory", async () => {
    const testDirectory = await fs.mkdtemp(path.join(os.tmpdir(), "fsd-file-crud-"));
    const testFile = path.join(testDirectory, "sample.txt");

    try {
        await createFile(testFile, "first version");
        assert.equal(await readFile(testFile), "first version");

        await updateFile(testFile, "updated version");
        assert.equal(await readFile(testFile), "updated version");

        await deleteFile(testFile);
        await assert.rejects(readFile(testFile), { code: "ENOENT" });
    } finally {
        await fs.rm(testDirectory, { recursive: true, force: true });
    }
});

test("does not overwrite a file during the create operation", async () => {
    const testDirectory = await fs.mkdtemp(path.join(os.tmpdir(), "fsd-file-crud-"));
    const testFile = path.join(testDirectory, "sample.txt");

    try {
        await createFile(testFile, "keep this");
        await assert.rejects(createFile(testFile, "replace this"), { code: "EEXIST" });
        assert.equal(await readFile(testFile), "keep this");
    } finally {
        await fs.rm(testDirectory, { recursive: true, force: true });
    }
});
