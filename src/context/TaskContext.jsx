import { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_TASKS } from '../data/initialTasks';
import { generateTaskId } from '../utils/dateUtils';

const TASKS_STORAGE_KEY = 'taskflow_tasks_v1';

const TaskContext = createContext(null);

function readStoredTasks() {
  try {
    const raw = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return INITIAL_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(readStoredTasks);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }, [tasks]);

  function addTask(input) {
    const nowIso = new Date().toISOString();
    const newTask = {
      id: generateTaskId(tasks),
      header: input.header.trim(),
      description: input.description.trim(),
      priority: input.priority,
      category: input.category,
      raisedAt: nowIso,
      dueDate: input.dueDate,
      status: input.status || 'Raised',
    };
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }

  function updateTask(taskId, updates) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          ...updates,
          header: updates.header !== undefined ? updates.header.trim() : task.header,
          description:
            updates.description !== undefined ? updates.description.trim() : task.description,
        };
      })
    );
  }

  function completeTask(taskId) {
    updateTask(taskId, { status: 'Closed' });
  }

  function reopenTask(taskId, nextStatus = 'Pending') {
    updateTask(taskId, { status: nextStatus });
  }

  function deleteTask(taskId) {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }

  function resetSampleTasks() {
    setTasks(INITIAL_TASKS);
  }

  function getTaskById(taskId) {
    return tasks.find((task) => task.id === taskId) || null;
  }

  return (
    <TaskContext.Provider
      value={{
        tasks,
        addTask,
        updateTask,
        completeTask,
        reopenTask,
        deleteTask,
        resetSampleTasks,
        getTaskById,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used inside a TaskProvider');
  }
  return ctx;
}
