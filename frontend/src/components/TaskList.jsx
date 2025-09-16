import React from "react";
import TaskItem from "./TaskItem";
import "./TaskList.css";

const TaskList = ({ tasks, editTask, deleteTask, toggleStatus }) => {
  if (!tasks.length) return <p>No tasks yet.</p>;

  return (
    <div className="task-list">
      {tasks.map(t => (
        <TaskItem key={t._id} task={t} editTask={editTask} deleteTask={deleteTask} toggleStatus={toggleStatus} />
      ))}
    </div>
  );
};

export default TaskList;
