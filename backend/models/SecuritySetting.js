const mongoose = require("mongoose");

const securitySettingSchema = new mongoose.Schema(
  {
    passwordMinLength: { type: Number, default: 8 },
    requireMfa: { type: Boolean, default: false },
    sessionTimeoutMinutes: { type: Number, default: 60 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SecuritySetting", securitySettingSchema);
