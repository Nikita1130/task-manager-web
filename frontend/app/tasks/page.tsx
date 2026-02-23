"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Tasks() {
  const router = useRouter();

  const [tasks, setTasks] = useState<any[]>([]);
  const [newTask, setNewTask] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 5;

  // ✅ Fetch Tasks
  const fetchTasks = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.push("/");
      return;
    }

    const res = await fetch(
      `http://localhost:5000/tasks?page=${page}&limit=${limit}&search=${search}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (res.ok) {
      const data = await res.json();
      setTasks(data.tasks);
      setTotal(data.total);
    }
  };

  // ✅ Create Task
  const createTask = async () => {
    if (!newTask.trim()) return;

    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: newTask }),
    });

    if (res.ok) {
      setNewTask("");
      fetchTasks();
    }
  };

  // ✅ Complete Task
  const completeTask = async (id: string) => {
    const token = localStorage.getItem("token");

    await fetch(`http://localhost:5000/tasks/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status: true }),
    });

    fetchTasks();
  };

  // ✅ Delete Task
  const deleteTask = async (id: string) => {
    const token = localStorage.getItem("token");

    await fetch(`http://localhost:5000/tasks/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    fetchTasks();
  };

  // ✅ Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  useEffect(() => {
    fetchTasks();
  }, [page, search]);

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Your Tasks</h1>
          <button
            onClick={handleLogout}
            className="bg-red-600 px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>

        {/* Search */}
        <input
          type="text"
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="p-2 mb-4 w-full text-black rounded"
        />

        {/* Add Task */}
        <div className="flex gap-2 mb-6">
          <input
            type="text"
            placeholder="Enter new task"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            className="flex-1 p-2 rounded-l bg-white text-black"
          />
          <button
            onClick={createTask}
            className="bg-green-600 px-4 py-2 rounded"
          >
            Add
          </button>
        </div>

        {/* Task List */}
        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="bg-gray-300 text-black p-4 rounded flex justify-between items-center"
            >
              <div>
                <h2 className="font-semibold">{task.title}</h2>
                <p>Status: {task.status ? "Completed" : "Pending"}</p>
              </div>

              <div className="flex gap-2">
                {!task.status && (
                  <button
                    onClick={() => completeTask(task.id)}
                    className="bg-blue-600 text-white px-3 py-1 rounded"
                  >
                    Complete
                  </button>
                )}

                <button
                  onClick={() => deleteTask(task.id)}
                  className="bg-red-600 text-white px-3 py-1 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* ✅ Pagination (NOW CORRECTLY OUTSIDE MAP) */}
        <div className="flex justify-between items-center mt-6">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="bg-gray-500 px-4 py-2 rounded"
          >
            Previous
          </button>

          <span>Page {page}</span>

          <button
            onClick={() => setPage(page + 1)}
            disabled={page * limit >= total}
            className="bg-gray-500 px-4 py-2 rounded"
          >
            Next
          </button>
        </div>

      </div>
    </div>
  );
}