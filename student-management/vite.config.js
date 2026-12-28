const path = require("node:path");
const { defineConfig } = require("vite");
const react = require("@vitejs/plugin-react");

module.exports = defineConfig({
    root: path.join(__dirname, "client"),
    plugins: [react()],
    server: {
        proxy: {
            "/students": process.env.VITE_API_PROXY_TARGET || "http://127.0.0.1:5000",
        },
    },
    build: {
        outDir: path.join(__dirname, "client-dist"),
        emptyOutDir: true,
    },
});
