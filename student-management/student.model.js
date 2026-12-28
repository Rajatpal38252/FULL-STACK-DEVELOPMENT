const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 80,
        },
        rollNumber: {
            type: String,
            required: true,
            trim: true,
            maxlength: 30,
            unique: true,
        },
        course: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        age: {
            type: Number,
            required: true,
            min: 1,
            max: 120,
        },
        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 254,
        },
        experimentRunId: {
            type: String,
            default: null,
            select: false,
        },
    },
    {
        collection: "students",
        timestamps: true,
        versionKey: false,
    },
);

module.exports = mongoose.model("Student", studentSchema);
