const express = require("express");
const { toggleReaction } = require("../controllers/reactionController");
const { protect } = require("../middleware/authMiddleware");
const validateObjectId = require("../middleware/validateObjectId");

const router = express.Router();

router.post("/:id/reactions", protect, validateObjectId(), toggleReaction);

module.exports = router;
