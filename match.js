import express from "express";
import User from "../models/User.js";
import Match from "../models/Match.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Normalize skill strings so "React" and "react " match the same way
const normalize = (s) => s.trim().toLowerCase();

// GET /api/match/suggestions
// Finds other users whose taught/wanted skills line up with the current user
router.get("/suggestions", auth, async (req, res) => {
  try {
    const me = await User.findById(req.userId);
    if (!me) return res.status(404).json({ message: "User not found" });

    const others = await User.find({ _id: { $ne: me._id } }).select("-password");

    const mutual = [];
    const partial = [];

    for (const other of others) {
      const iWantWhatTheyTeach = normalize(me.learnSkill) === normalize(other.teachSkill);
      const theyWantWhatITeach = normalize(other.learnSkill) === normalize(me.teachSkill);

      if (iWantWhatTheyTeach && theyWantWhatITeach) {
        mutual.push(other);
      } else if (iWantWhatTheyTeach) {
        partial.push(other);
      }
    }

    res.json({ mutual, partial });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/match/request/:recipientId
router.post("/request/:recipientId", auth, async (req, res) => {
  try {
    const { recipientId } = req.params;

    if (recipientId === req.userId) {
      return res.status(400).json({ message: "Cannot match with yourself" });
    }

    const existing = await Match.findOne({
      requester: req.userId,
      recipient: recipientId,
    });
    if (existing) {
      return res.status(400).json({ message: "Match request already sent" });
    }

    // Check if the recipient already requested us — if so, this becomes mutual
    const reverse = await Match.findOne({
      requester: recipientId,
      recipient: req.userId,
    });

    const match = await Match.create({
      requester: req.userId,
      recipient: recipientId,
      status: reverse ? "accepted" : "pending",
      isMutual: !!reverse,
    });

    if (reverse) {
      reverse.status = "accepted";
      reverse.isMutual = true;
      await reverse.save();
    }

    res.status(201).json(match);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/match/:matchId/respond
router.put("/:matchId/respond", auth, async (req, res) => {
  try {
    const { status } = req.body; // "accepted" or "rejected"
    const match = await Match.findById(req.params.matchId);

    if (!match) return res.status(404).json({ message: "Match not found" });
    if (match.recipient.toString() !== req.userId) {
      return res.status(403).json({ message: "Not authorized to respond to this match" });
    }

    match.status = status;
    await match.save();

    res.json(match);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// GET /api/match/my
router.get("/my", auth, async (req, res) => {
  try {
    const matches = await Match.find({
      $or: [{ requester: req.userId }, { recipient: req.userId }],
    })
      .populate("requester", "name email teachSkill learnSkill")
      .populate("recipient", "name email teachSkill learnSkill")
      .sort({ createdAt: -1 });

    res.json(matches);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

export default router;
