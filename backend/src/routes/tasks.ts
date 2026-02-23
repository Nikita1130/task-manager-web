import { Router } from "express";
import prisma from "../prisma";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

// CREATE TASK
router.post("/", authenticate, async (req: any, res) => {
  try {
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const task = await prisma.task.create({
      data: {
        title,
        userId: req.userId,
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// GET ALL TASKS (for logged-in user)
// GET TASKS (pagination + filter + search)
router.get("/", authenticate, async (req: any, res) => {
  try {
    const { page = "1", limit = "5", status, search } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    const whereCondition: any = {
      userId: req.userId,
    };

    // Filter by status
    if (status === "completed") {
      whereCondition.status = true;
    } else if (status === "pending") {
      whereCondition.status = false;
    }

    // Search by title
    if (search) {
      whereCondition.title = {
        contains: String(search),
        
      };
    }

    const tasks = await prisma.task.findMany({
      where: whereCondition,
      skip: (pageNumber - 1) * limitNumber,
      take: limitNumber,
      orderBy: { createdAt: "desc" },
    });

    const totalTasks = await prisma.task.count({
      where: whereCondition,
    });

    res.json({
      total: totalTasks,
      page: pageNumber,
      limit: limitNumber,
      tasks,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// TOGGLE TASK STATUS
router.patch("/:id/toggle", authenticate, async (req: any, res) => {
  try {
    const taskId = Number(req.params.id);

    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: req.userId,
      },
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { status: !task.status },
    });

    res.json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});
// UPDATE TASK TITLE
router.patch("/:id", authenticate, async (req: any, res) => {
  try {
    const taskId = Number(req.params.id);
    const { title } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: req.userId,
      },
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: { title },
    });

    res.json(updatedTask);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE TASK
router.delete("/:id", authenticate, async (req: any, res) => {
  try {
    const taskId = Number(req.params.id);

    const task = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: req.userId,
      },
    });

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    await prisma.task.delete({
      where: { id: taskId },
    });

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", authenticate, async (req: any, res) => {
  try {
    const taskId = Number(req.params.id);
    const { title, status } = req.body;

    // Check if task exists and belongs to user
    const existingTask = await prisma.task.findFirst({
      where: {
        id: taskId,
        userId: req.userId,
      },
    });

    if (!existingTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    const updatedTask = await prisma.task.update({
      where: {
        id: taskId   // ONLY id here
      },
      data: {
        title,
        status,
      },
    });

    res.json(updatedTask);

  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;