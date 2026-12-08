const mongoose = require("mongoose");

const experienceSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        image: {
            type: String,
            default: null,
        },

        companyName: {
            type: String,
            required: true,
            trim: true,
            index: true,
        },

        role: {
            type: String,
            required: true,
            trim: true,
        },

        package: {
            type: String,
            default: null,
            trim: true,
        },

        status: {
            type: String,
            enum: ["Selected", "Rejected", "Pending"],
            default: null,
        },

        text: {
            type: String,
            trim: true,
            default: "",
        },

        rounds: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "Round",
            }],
            validate: {
                validator: (value) => value.length > 0,
                message: "At least one round is required.",
            },
        },

        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],

        dislikes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],

        comments: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Comment"
        }],

    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Experience", experienceSchema);