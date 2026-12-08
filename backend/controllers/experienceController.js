const mongoose = require("mongoose");
const Experience = require("../models/Experience");
const Round = require("../models/Round");
const Follow = require("../models/Follow");
const Notification = require("../models/Notification");


exports.createExperience = async (req, res) => {
  let experienceId;
  try {
    const userId = req.user.userId;
    const {
      companyName,
      role,
      package: packageValue,
      status,
      text,
      rounds: roundsString,
    } = req.body;

    // Validate experience details
    if (!companyName?.trim() || !role?.trim()) {
      return res.status(400).json({
        message: "Company name and role are required.",
      });
    }

    // Convert rounds JSON string into an array
    let roundsData;
    try {
      roundsData = JSON.parse(roundsString);
    } catch (error) {
      return res.status(400).json({
        message: "Invalid rounds data.",
      });
    }
    if (!Array.isArray(roundsData) || roundsData.length === 0) {
      return res.status(400).json({
        message: "At least one round is required.",
      });
    }

    // Validate each round
    for (const round of roundsData) {
      if (!round.title?.trim() || !round.description?.trim()) {
        return res.status(400).json({
          message: "Every round must have a title and description.",
        });
      }
    }

    // Validate status
    const allowedStatus = ["Selected", "Pending", "Rejected"];
    if (status && !allowedStatus.includes(status)) {
      return res.status(400).json({
        message: "Invalid experience status.",
      });
    }

    // Find uploaded files
    const files = req.files || [];

    const coverImage = files.find(
      file => file.fieldname === "coverImage"
    );

    // Generate IDs before saving
    experienceId = new mongoose.Types.ObjectId();

    const roundIds = roundsData.map(
      () => new mongoose.Types.ObjectId()
    );

    // Create Experience document
    const experience = new Experience({
      _id: experienceId,
      user: userId,
      image: coverImage
        ? `uploads/images/${coverImage.filename}`
        : null,
      companyName: companyName.trim(),
      role: role.trim(),
      package: packageValue?.trim() || null,
      status: status || null,
      text: text?.trim() || "",
      rounds: roundIds,
    });

    await experience.save();

    // Create Round documents
    const roundDocuments = roundsData.map((round, index) => {
      const roundNumber = index + 1;
      const roundImages = files
        .filter(file => {
          const match = file.fieldname.match(
            /^round(\d+)_image(\d+)$/
          );
          return match && Number(match[1]) === roundNumber;
        })
        .sort((a, b) => {
          const imageA = Number(
            a.fieldname.match(/_image(\d+)$/)[1]
          );
          const imageB = Number(
            b.fieldname.match(/_image(\d+)$/)[1]
          );
          return imageA - imageB;
        })
        .map(file => `uploads/images/${file.filename}`);
      return {
        _id: roundIds[index],
        experienceId,
        title: round.title.trim(),
        description: round.description.trim(),
        date: round.date || undefined,
        images: roundImages,
      };
    });

    await Round.insertMany(roundDocuments);

    // Return created experience
    const savedExperience = await Experience.findById(experienceId)
      .populate("user", "-password")
      .populate("rounds");

    return res.status(201).json(savedExperience);

  } catch (error) {
    console.log("Create experience error:", error);

    // Remove partially created documents if something fails
    if (experienceId) {
      await Experience.deleteOne({ _id: experienceId });
      await Round.deleteMany({ experienceId });
    }

    return res.status(500).json({
      message: error.message || "Failed to create experience.",
    });
  }
};


exports.getAllExperiences = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    const experiences = await Experience.find()
      .populate("user", "-password")
      .populate("rounds")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    res.json(experiences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getFollowingExperiences = async (req, res) => {
  try {
    const userId = req.user.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = 10;

    const skip = (page - 1) * limit;

    const following = await Follow.find({ follower: userId }).select("following");
    const followingIds = following.map(f => f.following);

    const experiences = await Experience.find({ user: { $in: followingIds } })
      .populate("user", "-password")
      .populate("rounds")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json(experiences);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.likeExperience = async (req, res) => {
  try {
    const experienceId = req.params.id;
    const userId = req.user.userId;

    const experience = await Experience.findById(experienceId);

    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }
    const liked = experience.likes.includes(userId);
    if (liked) {
      experience.likes = experience.likes.filter(
        id => id.toString() !== userId
      );
    } else {
      experience.likes.push(userId);
      experience.dislikes = experience.dislikes.filter(
        id => id.toString() !== userId
      );
    }
    await experience.save();

    if (!liked) {
      const notification = new Notification({
        recipient: experience.user,
        sender: userId,
        type: "like",
        entityType: "experience",
        entityId: experienceId
      });
      await notification.save();
    }
    res.json({
      likes: experience.likes,
      dislikes: experience.dislikes
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.dislikeExperience = async (req, res) => {
  try {
    const experienceId = req.params.id;
    const userId = req.user.userId;

    const experience = await Experience.findById(experienceId);

    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }
    const disliked = experience.dislikes.includes(userId);
    if (disliked) {
      experience.dislikes = experience.dislikes.filter(
        id => id.toString() !== userId
      );
    } else {
      experience.dislikes.push(userId);
      experience.likes = experience.likes.filter(
        id => id.toString() !== userId
      );
    }
    await experience.save();
    if (!disliked) {
      const notification = new Notification({
        recipient: experience.user,
        sender: userId,
        type: "dislike",
        entityType: "experience",
        entityId: experienceId
      });
      await notification.save();
    }
    res.json({
      likes: experience.likes,
      dislikes: experience.dislikes
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteExperience = async (req, res) => {
  try {
    const experienceId = req.params.id;
    const userId = req.user.userId;

    const experience = await Experience.findById(experienceId);
    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }
    if (experience.user.toString() !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }
    await Experience.deleteOne({ _id: experienceId });
    res.json({ message: "Experience deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getExperience = async (req, res) => {
  try {
    const experienceId = req.params.id;
    const experience = await Experience.findById(experienceId)
      .populate("user", "-password")
      .populate("rounds");
    if (!experience) {
      return res.status(404).json({ message: "Experience not found" });
    }
    res.json(experience);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUserExperiences = async (req, res) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const experiences = await Experience.find({ user: userId })
      .populate("user", "-password")
      .populate("rounds")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    res.json(experiences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};