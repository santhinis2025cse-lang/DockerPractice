import Task from "../models/Task.js";
import User from "../models/User.js";
import mongoose from "mongoose";

const validStatuses = ["pending", "in_progress", "completed"];
const validPriorities = ["low", "medium", "high"];

const getTaskPayload = (user) =>
  user.role === "admin" ? {} : { assignedTo: user._id };

// Additional API: GET /api/tasks/recent returns the 5 newest visible tasks.
export const getRecentTasks = async (req, res) => {
  try {
    const tasks = await Task.find(getTaskPayload(req.user))
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get recent tasks failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Additional API: GET /api/tasks/status/:status filters visible tasks by status.
export const getTasksByStatus = async (req, res) => {
  try {
    if (!validStatuses.includes(req.params.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const tasks = await Task.find({
      ...getTaskPayload(req.user),
      status: req.params.status,
    })
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get tasks by status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Additional API: GET /api/tasks/priority/:priority filters visible tasks by priority.
export const getTasksByPriority = async (req, res) => {
  try {
    if (!validPriorities.includes(req.params.priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    const tasks = await Task.find({
      ...getTaskPayload(req.user),
      priority: req.params.priority,
    })
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ tasks });
  } catch (err) {
    console.error("Get tasks by priority failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Additional API: GET /api/tasks/:id returns one task to its assignee or an admin.
export const getTaskById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const task = await Task.findById(req.params.id)
      .populate("assignedTo", "name email")
      .lean();

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (
      req.user.role !== "admin" &&
      String(task.assignedTo?._id) !== String(req.user._id)
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    return res.status(200).json({ task });
  } catch (err) {
    console.error("Get task by ID failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTasks = async (req, res) => {
  try {
    const taskPayload =
      req.user.role === "admin" ? {} : { assignedTo: req.user._id };
    const tasks = await Task.find(taskPayload)
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ tasks });
  } catch (err) {
    console.erroer("Get tasks failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTaskStats = async (req, res) => {
  try {
    const taskPayload =
      req.user.role === "admin" ? {} : { assignedTo: req.user._id };

    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(taskPayload),
      Task.countDocuments({ ...taskPayload, status: "pending" }),
      Task.countDocuments({ ...taskPayload, status: "in_progress" }),
      Task.countDocuments({ ...taskPayload, status: "completed" }),
    ]);

    return res.status(200).json({
      role: req.user.role,
      total,
      pending,
      inProgress,
      completed,
    });
  } catch (err) {
    console.error("Get task stats failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, description, priority, assignedTo } = req.body;
    const assignedUserPayload = {
      _id: assignedTo,
      role: "member",
      blocked: false,
    };
    const assignedUser = await User.findOne(assignedUserPayload)
      .select("_id")
      .lean();

    if (!assignedUser) {
      return res.status(400).json({ message: "Valid active user required" });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      assignedTo: assignedUser._id,
      createdBy: req.user._id,
    });

    return res.status(201).json({ task });
  } catch (err) {
    console.error("Create task failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isAssignedUser = String(task.assignedTo) === String(req.user._id);
    if (!isAdmin && !isAssignedUser) {
      return res.status(403).json({ message: "Not allowed" });
    }

    if (!validStatuses.includes(req.body.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    task.status = req.body.status;
    await task.save();

    return res.status(200).json({ task });
  } catch (err) {
    console.error("Update task status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(200).json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete task failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
