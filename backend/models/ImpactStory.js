const mongoose = require("mongoose");

const impactStorySchema = new mongoose.Schema(
  {
    problemRaised: { type: String, required: true },
    actionTaken: { type: String, required: true },
    result: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ImpactStory", impactStorySchema);
