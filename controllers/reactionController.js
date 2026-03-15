const Answer = require("../models/Answer");
const Reaction = require("../models/Reaction");

const toggleReaction = async (req, res) => {
  try {
    const answerId = req.params.id;
    const { type } = req.body;
    const userId = req.user.id;

    if (!type || !["like", "dislike"].includes(type)) {
      return res.status(400).json({
        message: "Reakcijos tipas turi būti 'like' arba 'dislike'",
      });
    }

    const answerExists = await Answer.findById(answerId);

    if (!answerExists) {
      return res.status(404).json({ message: "Atsakymas nerastas" });
    }

    const existingReaction = await Reaction.findOne({ answerId, userId });

    let currentUserReaction = null;
    let message = "";

    if (!existingReaction) {
      await Reaction.create({ answerId, userId, type });
      currentUserReaction = type;
      message = "Reakcija pridėta sėkmingai";
    } else if (existingReaction.type === type) {
      await Reaction.findByIdAndDelete(existingReaction._id);
      currentUserReaction = null;
      message = "Reakcija pašalinta sėkmingai";
    } else {
      existingReaction.type = type;
      await existingReaction.save();
      currentUserReaction = type;
      message = "Reakcija atnaujinta sėkmingai";
    }

    const likesCount = await Reaction.countDocuments({
      answerId,
      type: "like",
    });
    const dislikesCount = await Reaction.countDocuments({
      answerId,
      type: "dislike",
    });

    return res.status(200).json({
      message,
      currentUserReaction,
      likesCount,
      dislikesCount,
    });
  } catch (error) {
    return res.status(500).json({ message: "Nepavyko atnaujinti reakcijos" });
  }
};

module.exports = { toggleReaction };
