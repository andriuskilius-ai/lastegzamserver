const express = require("express");
const { deleteAnswer } = require("../controllers/answerController");
const { protect } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.delete("/:id", protect, validateObjectId(), deleteAnswer);

module.exports = router;
