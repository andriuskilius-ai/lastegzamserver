const express = require("express");

const {
  getQuestions,
  getQuestionById,
  createQuestion,
  deleteQuestion,
} = require("../controllers/questionController");

const {
  getAnswersByQuestionId,
  createAnswer,
} = require("../controllers/answerController");

const { protect, optionalAuth } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.get("/", getQuestions);
router.get("/:id", validateObjectId(), getQuestionById);
router.post("/", protect, createQuestion);
router.delete("/:id", protect, validateObjectId(), deleteQuestion);

router.get(
  "/:id/answers",
  optionalAuth,
  validateObjectId(),
  getAnswersByQuestionId,
);
router.post("/:id/answers", protect, validateObjectId(), createAnswer);

module.exports = router;
