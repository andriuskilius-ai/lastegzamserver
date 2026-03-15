const mongoose = require("mongoose");

const answerSchema = new mongoose.Schema(
  {
    answerText: {
      type: String,
      required: [true, "Atsakymo tekstas yra privalomas"],
      trim: true,
      minlength: 2,
      maxlength: 2000,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Answer", answerSchema);
