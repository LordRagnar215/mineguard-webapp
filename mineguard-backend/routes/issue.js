const express = require("express");
const router = express.Router();
const Issue = require("../models/Issue");

// ✅ Supervisor reports an issue
router.post("/report", async (req, res) => {
  try {
    const { shiftId, supervisorId, description, priority } = req.body;

    

    const issue = await Issue.create({
      shiftId,
      supervisorId,
      description,
      priority,
    });

    res.status(201).json({ message: "Issue reported successfully", issue });
  } catch (error) {
    console.error("Error reporting issue:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Manager fetches all issues
router.get("/", async (req, res) => {
  try {
    const issues = await Issue.findAll();
    res.json({ issues });
  } catch (error) {
    console.error("Error fetching issues:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ✅ Manager resolves an issue
router.patch("/:issueId/resolve", async (req, res) => {
  try {
    const { issueId } = req.params;
    const issue = await Issue.findByPk(issueId);

    if (!issue) {
      return res.status(404).json({ error: "Issue not found" });
    }

    issue.status = "resolved";
    await issue.save();

    res.json({ message: "Issue marked as resolved" });
  } catch (error) {
    console.error("Error resolving issue:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
