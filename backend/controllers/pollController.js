const Poll = require("../models/Poll");

const createPoll = async (req, res, next) => {
  try {
    const { question, options } = req.body;

    if (!Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: "At least two options are required" });
    }

    const poll = await Poll.create({
      question,
      options: options.map((opt) => ({ text: opt })),
      createdBy: req.user._id,
    });

    return res.status(201).json(poll);
  } catch (error) {
    return next(error);
  }
};

const listPolls = async (_req, res, next) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 });
    const mapped = polls.map((poll) => {
      const totalVotes = poll.votes.length;
      const results = poll.options.map((option, index) => {
        const count = poll.votes.filter((vote) => vote.optionIndex === index).length;
        return {
          name: option.text,
          votes: count,
          percentage: totalVotes > 0 ? Number(((count / totalVotes) * 100).toFixed(2)) : 0,
        };
      });

      return {
        ...poll.toObject(),
        totalVotes,
        results,
      };
    });

    return res.json(mapped);
  } catch (error) {
    return next(error);
  }
};

const votePoll = async (req, res, next) => {
  try {
    const { optionIndex } = req.body;
    const poll = await Poll.findById(req.params.id);

    if (!poll) {
      return res.status(404).json({ message: "Poll not found" });
    }

    if (poll.votes.some((vote) => vote.user.toString() === req.user._id.toString())) {
      return res.status(400).json({ message: "You have already voted on this poll" });
    }

    if (typeof optionIndex !== "number" || optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ message: "Invalid option index" });
    }

    poll.votes.push({ user: req.user._id, optionIndex });
    await poll.save();
    return res.json({ message: "Vote recorded" });
  } catch (error) {
    return next(error);
  }
};

module.exports = { createPoll, listPolls, votePoll };
