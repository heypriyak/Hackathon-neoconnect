const mongoose = require("mongoose");

const pollSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    options: [
      {
        text: { type: String, required: true },
      },
    ],
    votes: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        optionIndex: { type: Number, required: true },
      },
    ],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Poll", pollSchema);
