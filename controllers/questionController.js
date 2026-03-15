const Question = require("../models/Question");
const Answer = require("../models/Answer");
const Reaction = require("../models/Reaction");

const getQuestions = async (req, res) => {
  try {
    const { status } = req.query;

    const questions = await Question.find()
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .lean();

    const questionIds = questions.map((question) => question._id);

    const answerCounts = await Answer.aggregate([
      {
        $match: {
          questionId: { $in: questionIds },
        },
      },
      {
        $group: {
          _id: "$questionId",
          count: { $sum: 1 },
        },
      },
    ]);

    const countsMap = new Map(
      answerCounts.map((item) => [String(item._id), item.count]),
    );

    let formattedQuestions = questions.map((question) => ({
      _id: question._id,
      questionText: question.questionText,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
      user: {
        _id: question.userId?._id,
        name: question.userId?.name || "Unknown",
      },
      answersCount: countsMap.get(String(question._id)) || 0,
    }));

    if (status === "answered") {
      formattedQuestions = formattedQuestions.filter(
        (question) => question.answersCount > 0,
      );
    }

    if (status === "unanswered") {
      formattedQuestions = formattedQuestions.filter(
        (question) => question.answersCount === 0,
      );
    }

    return res.status(200).json(formattedQuestions);
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko gauti klausimų" });
  }
};

const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate("userId", "name")
      .lean();

    if (!question) {
      return res.status(404).json({ message: "Klausimas nerastas" });
    }

    return res.status(200).json({
      _id: question._id,
      questionText: question.questionText,
      createdAt: question.createdAt,
      updatedAt: question.updatedAt,
      user: {
        _id: question.userId?._id,
        name: question.userId?.name || "Unknown",
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko gauti klausimo" });
  }
};

const createQuestion = async (req, res) => {
  try {
    const { questionText } = req.body;

    if (!questionText || !questionText.trim()) {
      return res
        .status(400)
        .json({ message: "Klausimo tekstas yra privalomas" });
    }

    if (questionText.trim().length < 5) {
      return res.status(400).json({ message: "Klausimas per trumpas" });
    }

    const question = await Question.create({
      questionText: questionText.trim(),
      userId: req.user.id,
    });

    return res.status(201).json({
      message: "Klausimas sukurtas sėkmingai",
      question,
    });
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko sukurti klausimo" });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: "Klausimas nerastas" });
    }

    if (question.userId.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Neturi teisės ištrinti šio klausimo" });
    }

    const answers = await Answer.find({ questionId: question._id }).select(
      "_id",
    );
    const answerIds = answers.map((answer) => answer._id);

    if (answerIds.length > 0) {
      await Reaction.deleteMany({ answerId: { $in: answerIds } });
    }

    await Answer.deleteMany({ questionId: question._id });
    await Question.findByIdAndDelete(question._id);

    return res.status(200).json({ message: "Klausimas ištrintas sėkmingai" });
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko ištrinti klausimo" });
  }
};

module.exports = {
  getQuestions,
  getQuestionById,
  createQuestion,
  deleteQuestion,
};
