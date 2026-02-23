import taskRoutes from "./routes/tasks";
import prisma from "./prisma";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth";


const app = express();

app.use(cors());
app.use(express.json());
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

app.get("/", async (req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});