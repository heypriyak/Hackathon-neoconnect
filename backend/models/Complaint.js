const mongoose = require("mongoose");
const Counter = require("./Counter");

const complaintSchema = new mongoose.Schema(
  {
    trackingId: { type: String, unique: true, index: true },
    category: {
      type: String,
      enum: ["Safety", "Policy", "Facilities", "HR", "Other"],
      required: true,
    },
    department: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    severity: { type: String, enum: ["Low", "Medium", "High"], required: true },
    description: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["New", "Assigned", "In Progress", "Pending", "Resolved", "Escalated"],
      default: "New",
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    anonymous: { type: Boolean, default: false },
    attachments: [{ type: String }],
    notes: [
      {
        text: { type: String, required: true },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    lastStatusUpdateAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

complaintSchema.pre("validate", async function complaintPreValidate(next) {
  if (!this.isNew || this.trackingId) return next();

  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { year },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const paddedSeq = String(counter.seq).padStart(3, "0");
  this.trackingId = `NEO-${year}-${paddedSeq}`;
  next();
});

module.exports = mongoose.model("Complaint", complaintSchema);
