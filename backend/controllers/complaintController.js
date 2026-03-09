const Complaint = require("../models/Complaint");

const createComplaint = async (req, res, next) => {
  try {
    const { category, department, location, severity, description, anonymous } = req.body;
    const files = req.files || [];
    const attachments = files.map((f) => `/uploads/${f.filename}`);

    const complaint = await Complaint.create({
      category,
      department,
      location,
      severity,
      description,
      anonymous: anonymous === "true" || anonymous === true,
      // Keep submitter link for self-tracking while preserving anonymous flag semantics.
      submittedBy: req.user._id,
      attachments,
    });

    return res.status(201).json(complaint);
  } catch (error) {
    return next(error);
  }
};

const listComplaints = async (req, res, next) => {
  try {
    const { role, _id: userId } = req.user;
    let query = {};

    if (role === "Staff") {
      query = { submittedBy: userId };
    }

    if (role === "Case Manager") {
      query = { assignedTo: userId };
    }

    const complaints = await Complaint.find(query)
      .populate("assignedTo", "name email role")
      .sort({ createdAt: -1 });

    return res.json(complaints);
  } catch (error) {
    return next(error);
  }
};

const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate("assignedTo", "name email role")
      .populate("notes.addedBy", "name role");

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (req.user.role === "Staff" && complaint.submittedBy?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (req.user.role === "Case Manager" && complaint.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return res.json(complaint);
  } catch (error) {
    return next(error);
  }
};

const assignComplaint = async (req, res, next) => {
  try {
    const { assignedTo } = req.body;

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      {
        assignedTo,
        status: "Assigned",
        lastStatusUpdateAt: new Date(),
      },
      { new: true }
    );

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    return res.json(complaint);
  } catch (error) {
    return next(error);
  }
};

const updateComplaint = async (req, res, next) => {
  try {
    const { status, note } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const isCaseManager = req.user.role === "Case Manager";
    const ownsCase = complaint.assignedTo?.toString() === req.user._id.toString();

    if (isCaseManager && !ownsCase) {
      return res.status(403).json({ message: "Forbidden: not assigned to you" });
    }

    if (status) {
      complaint.status = status;
      complaint.lastStatusUpdateAt = new Date();
    }

    if (note) {
      complaint.notes.push({ text: note, addedBy: req.user._id });
    }

    await complaint.save();
    return res.json(complaint);
  } catch (error) {
    return next(error);
  }
};

const complaintAnalytics = async (_req, res, next) => {
  try {
    const openByDepartment = await Complaint.aggregate([
      { $match: { status: { $ne: "Resolved" } } },
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, name: "$_id", value: "$count" } },
    ]);

    const byDepartment = await Complaint.aggregate([
      { $group: { _id: "$department", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", value: "$count" } },
    ]);

    const byCategory = await Complaint.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", value: "$count" } },
    ]);

    const bySeverity = await Complaint.aggregate([
      { $group: { _id: "$severity", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", value: "$count" } },
    ]);

    const byStatus = await Complaint.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
      { $project: { _id: 0, name: "$_id", value: "$count" } },
    ]);

    const hotspots = await Complaint.aggregate([
      {
        $group: {
          _id: { department: "$department", category: "$category" },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gte: 5 } } },
      {
        $project: {
          _id: 0,
          department: "$_id.department",
          category: "$_id.category",
          count: 1,
          hotspot: { $literal: true },
        },
      },
    ]);

    return res.json({ openByDepartment, byDepartment, byCategory, bySeverity, byStatus, hotspots });
  } catch (error) {
    return next(error);
  }
};

const resolvedDigest = async (_req, res, next) => {
  try {
    const resolved = await Complaint.find({ status: "Resolved" })
      .select("trackingId category department severity description updatedAt")
      .sort({ updatedAt: -1 })
      .limit(50);

    const digest = resolved.map((item) => ({
      trackingId: item.trackingId,
      title: `${item.category} issue in ${item.department}`,
      summary: item.description.length > 150 ? `${item.description.slice(0, 150)}...` : item.description,
      severity: item.severity,
      resolvedAt: item.updatedAt,
    }));

    return res.json(digest);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createComplaint,
  listComplaints,
  getComplaintById,
  assignComplaint,
  updateComplaint,
  complaintAnalytics,
  resolvedDigest,
};
