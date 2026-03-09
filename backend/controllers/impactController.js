const ImpactStory = require("../models/ImpactStory");

const listImpactStories = async (_req, res, next) => {
  try {
    const stories = await ImpactStory.find().sort({ createdAt: -1 });
    return res.json(stories);
  } catch (error) {
    return next(error);
  }
};

const createImpactStory = async (req, res, next) => {
  try {
    const { problemRaised, actionTaken, result } = req.body;
    const story = await ImpactStory.create({
      problemRaised,
      actionTaken,
      result,
      createdBy: req.user._id,
    });
    return res.status(201).json(story);
  } catch (error) {
    return next(error);
  }
};

module.exports = { listImpactStories, createImpactStory };
