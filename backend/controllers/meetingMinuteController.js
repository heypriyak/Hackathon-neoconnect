const MeetingMinute = require("../models/MeetingMinute");

const uploadMeetingMinute = async (req, res, next) => {
  try {
    const file = req.file;
    const { title } = req.body;

    if (!file) {
      return res.status(400).json({ message: "File is required" });
    }

    const minute = await MeetingMinute.create({
      title,
      fileUrl: `/uploads/${file.filename}`,
      uploadedBy: req.user._id,
    });

    return res.status(201).json(minute);
  } catch (error) {
    return next(error);
  }
};

const listMeetingMinutes = async (_req, res, next) => {
  try {
    const minutes = await MeetingMinute.find().sort({ createdAt: -1 });
    return res.json(minutes);
  } catch (error) {
    return next(error);
  }
};

module.exports = { uploadMeetingMinute, listMeetingMinutes };
