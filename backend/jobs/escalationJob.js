const cron = require("node-cron");
const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification");
const User = require("../models/User");

const initializeEscalationJob = () => {
  cron.schedule("0 0 * * *", async () => {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const staleComplaints = await Complaint.find({
      assignedTo: { $ne: null },
      status: { $nin: ["Resolved", "Escalated"] },
      lastStatusUpdateAt: { $lte: sevenDaysAgo },
    }).select("_id trackingId assignedTo");

    if (staleComplaints.length === 0) {
      return;
    }

    const complaintIds = staleComplaints.map((c) => c._id);

    await Complaint.updateMany(
      { _id: { $in: complaintIds } },
      { $set: { status: "Escalated", lastStatusUpdateAt: new Date() } }
    );

    const managementUsers = await User.find({ role: { $in: ["Secretariat", "Admin"] } }).select("_id");

    const notifications = staleComplaints.flatMap((complaint) => {
      const managementNotifications = managementUsers.map((manager) => ({
        user: manager._id,
        complaint: complaint._id,
        message: `Case ${complaint.trackingId} escalated after 7 days without update.`,
      }));

      return [
        {
          user: complaint.assignedTo,
          complaint: complaint._id,
          message: `Case ${complaint.trackingId} has been escalated due to inactivity.`,
        },
        ...managementNotifications,
      ];
    });

    await Notification.insertMany(notifications);
  });
};

module.exports = initializeEscalationJob;
