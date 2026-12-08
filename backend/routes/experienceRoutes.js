const express = require("express");
const upload = require("../middleware/upload");
const router = express.Router();

const { createExperience, getAllExperiences, getFollowingExperiences, likeExperience, dislikeExperience, deleteExperience, getExperience, getUserExperiences } = require("../controllers/experienceController");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, upload.any(), createExperience);
router.get("/", getAllExperiences);
router.get("/following", authMiddleware, getFollowingExperiences);
router.put("/:id/like", authMiddleware, likeExperience);
router.put("/:id/dislike", authMiddleware, dislikeExperience);
router.delete("/:id", authMiddleware, deleteExperience);
// router.put("/:id", authMiddleware, updateExperience);
router.get("/:id", getExperience);
router.get("/user/:userId", getUserExperiences);

module.exports = router;