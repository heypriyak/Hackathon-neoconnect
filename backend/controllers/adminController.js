const User = require("../models/User");
const SecuritySetting = require("../models/SecuritySetting");

const listUsers = async (_req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return next(error);
  }
};

const listCaseManagers = async (_req, res, next) => {
  try {
    const users = await User.find({ role: "Case Manager" })
      .select("name email role department")
      .sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(user);
  } catch (error) {
    return next(error);
  }
};

const getSecuritySettings = async (_req, res, next) => {
  try {
    let settings = await SecuritySetting.findOne();
    if (!settings) {
      settings = await SecuritySetting.create({});
    }
    return res.json(settings);
  } catch (error) {
    return next(error);
  }
};

const updateSecuritySettings = async (req, res, next) => {
  try {
    const payload = {
      passwordMinLength: req.body.passwordMinLength,
      requireMfa: req.body.requireMfa,
      sessionTimeoutMinutes: req.body.sessionTimeoutMinutes,
      updatedBy: req.user._id,
    };

    const settings = await SecuritySetting.findOneAndUpdate({}, payload, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    });

    return res.json(settings);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listUsers,
  listCaseManagers,
  updateUserRole,
  getSecuritySettings,
  updateSecuritySettings,
};
