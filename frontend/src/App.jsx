import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import Login from "./components/Login";
import Register from "./components/Register";
import API from "./api/axios";
import "./App.css";

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [editTaskData, setEditTaskData] = useState(null);

  const fetchTasks = async () => {
    try {
      const { data } = await API.get("/tasks?page=1&limit=10");
      setTasks(data.tasks);
    } catch (err) {
      console.error(err);
    }
  };

  const editTask = (task) => setEditTaskData(task);

  // const deleteTask = async (id) => {
  //   if(window.confirm("Are you sure?")){
  //     await API.delete(`/tasks/${id}`);
  //     fetchTasks();
  //   }
  // };

  const deleteTask = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await API.delete(`/tasks/${id}`);
        fetchTasks(); // Refresh list after deletion
      } catch (err) {
        console.error("Error deleting task:", err.response?.data || err.message);
        alert("Failed to delete task. Check console for details.");
      }
    }
  };

  const toggleStatus = async (id, status) => {
    const newStatus = status === "pending" ? "completed" : "pending";
    await API.patch(`/tasks/${id}/status`, { status: newStatus });
    fetchTasks();
  };

  useEffect(()=>{ fetchTasks(); }, []);

  return (
    <div className="Container">
      <h1>Task Manager</h1>
      <TaskForm fetchTasks={fetchTasks} editTaskData={editTaskData} setEditTaskData={setEditTaskData}/>
      <TaskList tasks={tasks} editTask={editTask} deleteTask={deleteTask} toggleStatus={toggleStatus}/>
    </div>
  );
};

const App = () => {
  const [isAuth, setIsAuth] = useState(!!localStorage.getItem("token"));

  return (
    <Router>
      <Routes>
        <Route path="/" element={isAuth ? <Dashboard/> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login setIsAuth={setIsAuth}/>} />
        <Route path="/register" element={<Register/>} />
      </Routes>
    </Router>
  );
};

export default App;
