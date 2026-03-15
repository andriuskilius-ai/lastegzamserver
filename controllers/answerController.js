const Question = require("../models/Question");
const Answer = require("../models/Answer");
const Reaction = require("../models/Reaction");

const getAnswersByQuestionId = async (req, res) => {
  try {
    const questionId = req.params.id;

    const questionExists = await Question.findById(questionId);

    if (!questionExists) {
      return res.status(404).json({ message: "Klausimas nerastas" });
    }

    const answers = await Answer.find({ questionId })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .lean();

    const answerIds = answers.map((answer) => answer._id);

    const reactions = await Reaction.find({
      answerId: { $in: answerIds },
    }).lean();

    const formattedAnswers = answers.map((answer) => {
      const answerReactions = reactions.filter(
        (reaction) => String(reaction.answerId) === String(answer._id),
      );

      const likesCount = answerReactions.filter(
        (reaction) => reaction.type === "like",
      ).length;

      const dislikesCount = answerReactions.filter(
        (reaction) => reaction.type === "dislike",
      ).length;

      let currentUserReaction = null;

      if (req.user?.id) {
        const currentReaction = answerReactions.find(
          (reaction) => String(reaction.userId) === String(req.user.id),
        );
        currentUserReaction = currentReaction ? currentReaction.type : null;
      }

      return {
        _id: answer._id,
        answerText: answer.answerText,
        createdAt: answer.createdAt,
        updatedAt: answer.updatedAt,
        user: {
          _id: answer.userId?._id,
          name: answer.userId?.name || "Unknown",
        },
        likesCount,
        dislikesCount,
        currentUserReaction,
      };
    });

    return res.status(200).json(formattedAnswers);
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko gauti atsakymų" });
  }
};

const createAnswer = async (req, res) => {
  try {
    const { answerText } = req.body;
    const questionId = req.params.id;

    if (!answerText || !answerText.trim()) {
      return res
        .status(400)
        .json({ message: "Atsakymo tekstas yra privalomas" });
    }

    const questionExists = await Question.findById(questionId);

    if (!questionExists) {
      return res.status(404).json({ message: "Klausimas nerastas" });
    }

    const createdAnswer = await Answer.create({
      answerText: answerText.trim(),
      questionId,
      userId: req.user.id,
    });

    const answer = await Answer.findById(createdAnswer._id)
      .populate("userId", "name")
      .lean();

    return res.status(201).json({
      message: "Atsakymas sukurtas sėkmingai",
      answer: {
        _id: answer._id,
        answerText: answer.answerText,
        createdAt: answer.createdAt,
        updatedAt: answer.updatedAt,
        likesCount: 0,
        dislikesCount: 0,
        currentUserReaction: null,
        user: {
          _id: answer.userId?._id,
          name: answer.userId?.name || "Unknown",
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko sukurti atsakymo" });
  }
};

const deleteAnswer = async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id);

    if (!answer) {
      return res.status(404).json({ message: "Atsakymas nerastas" });
    }

    if (answer.userId.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Neturi teisės ištrinti šio atsakymo" });
    }

    await Reaction.deleteMany({ answerId: answer._id });
    await Answer.findByIdAndDelete(answer._id);

    return res.status(200).json({ message: "Atsakymas ištrintas sėkmingai" });
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko ištrinti atsakymo" });
  }
};

module.exports = {
  getAnswersByQuestionId,
  createAnswer,
  deleteAnswer,
};
