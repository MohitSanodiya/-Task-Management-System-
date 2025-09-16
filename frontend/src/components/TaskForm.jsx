import React, { useState, useEffect } from "react";
import API from "../api/axios";
import "./TaskForm.css";

const TaskForm = ({ fetchTasks, editTaskData, setEditTaskData }) => {
  const [task, setTask] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "Low", // matches backend enum
  });

  // If editing, populate form with existing task data
  useEffect(() => {
    if (editTaskData) {
      setTask({
        ...editTaskData,
        priority: editTaskData.priority, // match backend enum
        dueDate: editTaskData.dueDate ? editTaskData.dueDate.split("T")[0] : "",
      });
    }
  }, [editTaskData]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation
    if (!task.title || !task.description || !task.dueDate) {
      alert("Please fill all required fields!");
      return;
    }

    try {
      if (editTaskData) {
        await API.put(`/tasks/${editTaskData._id}`, task);
        setEditTaskData(null);
      } else {
        await API.post("/tasks", task);
      }

      // Reset form after submission
      setTask({ title: "", description: "", dueDate: "", priority: "Low" });
      fetchTasks();
    } catch (err) {
      console.error(err.response?.data || err);
      alert(
        "Error saving task: " + (err.response?.data?.message || "Check console")
      );
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        placeholder="Title"
        value={task.title}
        onChange={(e) => setTask({ ...task, title: e.target.value })}
        required
      />

      <input
        placeholder="Description"
        value={task.description}
        onChange={(e) => setTask({ ...task, description: e.target.value })}
        required
      />

      <input
        type="date"
        value={task.dueDate}
        onChange={(e) => setTask({ ...task, dueDate: e.target.value })}
        required
      />

      <select
        value={task.priority}
        onChange={(e) => setTask({ ...task, priority: e.target.value })}
      >
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>

      <button type="submit">{editTaskData ? "Update" : "Add"} Task</button>
    </form>
  );
};

export default TaskForm;
