const allowedFields = ["name", "rollNumber", "course", "age", "email"];

function validateStudentInput(body, { partial = false } = {}) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { data: null, errors: ["A JSON object is required."] };
    }

    const errors = [];
    const data = {};
    const receivedFields = Object.keys(body);
    const unexpectedFields = receivedFields.filter((field) => !allowedFields.includes(field));

    if (unexpectedFields.length > 0) {
        errors.push(`Unexpected field(s): ${unexpectedFields.join(", ")}.`);
    }
    if (partial && receivedFields.length === 0) {
        errors.push("At least one student field must be provided.");
    }
    if (!partial) {
        for (const field of allowedFields) {
            if (body[field] === undefined || body[field] === null || body[field] === "") {
                errors.push(`${field} is required.`);
            }
        }
    }

    for (const field of receivedFields) {
        if (!allowedFields.includes(field)) {
            continue;
        }

        const value = body[field];
        if (field === "age") {
            const age = typeof value === "number" ? value : Number(value);
            if (!Number.isInteger(age) || age < 1 || age > 120) {
                errors.push("age must be a whole number between 1 and 120.");
            } else {
                data.age = age;
            }
            continue;
        }

        if (typeof value !== "string" || value.trim().length === 0) {
            errors.push(`${field} must be a non-empty string.`);
            continue;
        }

        const cleanValue = value.trim();
        const maximumLength = field === "rollNumber" ? 30 : field === "email" ? 254 : 80;
        if ((field === "name" && cleanValue.length < 2) || cleanValue.length > maximumLength) {
            errors.push(`${field} has an invalid length.`);
            continue;
        }
        if (field === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanValue)) {
            errors.push("email must be a valid email address.");
            continue;
        }

        data[field] = cleanValue;
    }

    return { data: errors.length === 0 ? data : null, errors };
}

module.exports = { validateStudentInput };
