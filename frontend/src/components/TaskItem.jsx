import React from "react";
import "./TaskItem.css";

const TaskItem = ({ task, editTask, deleteTask, toggleStatus }) => {
  const priorityColors = {
    High: "red",
    Medium: "orange",
    Low: "green",
  };

  return (
    <div className="task-item" style={{ borderLeft:`6px solid ${priorityColors[task.priority]}` }}>
      <h3>{task.title}</h3>
      <p>{task.description}</p>
      <p>Due: {task.dueDate?.slice(0,10)}</p>
      <p>Status: {task.status}</p>
      <div>
        <button onClick={()=>editTask(task)}>Edit</button>
        <button onClick={()=>deleteTask(task._id)}>Delete</button>
        <button onClick={()=>toggleStatus(task._id, task.status)}>
          {task.status === "pending" ? "Mark Completed" : "Mark Pending"}
        </button>
      </div>
    </div>
  );
};
export default TaskItem;
