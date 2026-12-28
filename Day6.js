const fs = require("node:fs");

fs.readFile("Myfile.text", "utf8", (error, data) => {
    if (error) {
        console.error(`Unable to read Myfile.text: ${error.message}`);
        return;
    }

    console.log(data);
});