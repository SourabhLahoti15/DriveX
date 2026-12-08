const mongoose = require("mongoose");

const roundSchema = new mongoose.Schema(
  {
    experienceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Experience",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    date: {
      type: Date,
    },

    images: [
      {
        type: String,
      },
    ]
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Round", roundSchema);