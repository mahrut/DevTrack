
import { useEffect, useState } from 'react';
import './index.css';

const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Complete React fundamentals',
    category: 'Learning',
    done: true,
  },
  {
    id: 2,
    title: 'Build a personal portfolio',
    category: 'Development',
    done: false,
  },
  {
    id: 3,
    title: 'Practice JavaScript problems',
    category: 'Practice',
    done: false,
  },
];

const STORAGE_KEY = 'devtrack-tasks';

function App() {
  // Load tasks from LocalStorage when the application starts
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem(STORAGE_KEY);

      return savedTasks !== null
        ? JSON.parse(savedTasks)
        : INITIAL_TASKS;
    } catch (error) {
      console.error('Failed to load saved tasks:', error);
      return INITIAL_TASKS;
    }
  });

  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('Development');

  // Editing states
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('Development');

  // Save tasks whenever the task list changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Failed to save tasks:', error);
    }
  }, [tasks]);

  // Calculate statistics
  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;

  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round((completed / tasks.length) * 100);

  // Add a new task
  const addTask = (event) => {
    event.preventDefault();

    if (!taskTitle.trim()) return;

    const newTask = {
      id: Date.now(),
      title: taskTitle.trim(),
      category: taskCategory,
      done: false,
    };

    setTasks((previousTasks) => [...previousTasks, newTask]);

    setTaskTitle('');
    setTaskCategory('Development');
  };

  // Delete a task
  const deleteTask = (taskId) => {
    setTasks((previousTasks) =>
      previousTasks.filter((task) => task.id !== taskId)
    );

    if (editingTaskId === taskId) {
      cancelEdit();
    }
  };

  // Start editing a task
  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
  };

  // Save edited task
  const saveEdit = (event) => {
    event.preventDefault();

    if (!editTitle.trim()) return;

    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === editingTaskId
          ? {
              ...task,
              title: editTitle.trim(),
              category: editCategory,
            }
          : task
      )
    );

    cancelEdit();
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditTitle('');
    setEditCategory('Development');
  };

  // Mark task as completed or incomplete
  const toggleTask = (taskId) => {
    setTasks((previousTasks) =>
      previousTasks.map((task) =>
        task.id === taskId
          ? { ...task, done: !task.done }
          : task
      )
    );
  };

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">
          DevTrack<span>.</span>
        </h2>

        <p className="nav-label">WORKSPACE</p>

        <a className="nav-link active" href="#dashboard">
          Dashboard
        </a>

        <a className="nav-link" href="#tasks">
          My Tasks
        </a>

        <a className="nav-link" href="#progress">
          Progress
        </a>

        <div className="sidebar-footer">
          Developer Productivity
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content" id="dashboard">

        {/* Header */}
        <header className="topbar">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1>Dashboard</h1>
          </div>

          <div className="avatar">D</div>
        </header>

        {/* Welcome Section */}
        <section className="welcome">
          <div>
            <p className="eyebrow">WELCOME BACK</p>

            <h2>Make today productive.</h2>

            <p>
              Stay focused, organize your work,
              and track your progress.
            </p>
          </div>

          <div className="welcome-icon">✦</div>
        </section>

        {/* Statistics */}
        <section className="stats-grid" id="progress">

          <article className="stat-card">
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
            <span>Tasks in your workspace</span>
          </article>

          <article className="stat-card">
            <p>Completed</p>
            <h2>{completed}</h2>
            <span>Successfully finished</span>
          </article>

          <article className="stat-card">
            <p>Remaining</p>
            <h2>{remaining}</h2>
            <span>Tasks to work on</span>
          </article>

        </section>

        {/* Completion Progress */}
        <section className="progress-section">

          <div className="progress-heading">
            <div>
              <p className="eyebrow">YOUR ACHIEVEMENTS</p>
              <h2>Task Completion</h2>
            </div>

            <strong>{completionRate}%</strong>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-label="Task completion"
            aria-valuenow={completionRate}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="progress-fill"
              style={{ width: `${completionRate}%` }}
            />
          </div>

          <p className="progress-description">
            You have completed {completed} out of {tasks.length} tasks.
          </p>

        </section>

        {/* Add New Task */}
        <section className="add-task-section">

          <div className="section-heading">
            <div>
              <p className="eyebrow">STAY ORGANIZED</p>
              <h2>Add a New Task</h2>
            </div>
          </div>

          <form className="task-form" onSubmit={addTask}>

            <input
              type="text"
              placeholder="What do you need to accomplish?"
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              maxLength={100}
              aria-label="Task title"
              required
            />

            <select
              value={taskCategory}
              onChange={(event) => setTaskCategory(event.target.value)}
              aria-label="Task category"
            >
              <option value="Development">Development</option>
              <option value="Learning">Learning</option>
              <option value="Practice">Practice</option>
              <option value="Personal">Personal</option>
            </select>

            <button type="submit">
              + Add Task
            </button>

          </form>

        </section>

        {/* Task List */}
        <section className="tasks-section" id="tasks">

          <div className="section-heading">
            <div>
              <p className="eyebrow">YOUR WORK</p>
              <h2>Recent Tasks</h2>
            </div>

            <span className="task-count">
              {tasks.length} tasks
            </span>
          </div>

          <div className="task-list">

            {tasks.map((task) => (

              <article className="task-item" key={task.id}>

                {editingTaskId === task.id ? (

                  /* Edit Form */
                  <form
                    className="edit-task-form"
                    onSubmit={saveEdit}
                  >

                    <input
                      type="text"
                      value={editTitle}
                      onChange={(event) =>
                        setEditTitle(event.target.value)
                      }
                      placeholder="Enter task title"
                      maxLength={100}
                      required
                      aria-label="Edit task title"
                      autoFocus
                    />

                    <select
                      value={editCategory}
                      onChange={(event) =>
                        setEditCategory(event.target.value)
                      }
                      aria-label="Edit task category"
                    >
                      <option value="Development">Development</option>
                      <option value="Learning">Learning</option>
                      <option value="Practice">Practice</option>
                      <option value="Personal">Personal</option>
                    </select>

                    <button type="submit" className="save-button">
                      Save
                    </button>

                    <button
                      type="button"
                      className="cancel-button"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>

                  </form>

                ) : (

                  /* Task Display */
                  <>
                    <button
                      type="button"
                      className={`task-check ${
                        task.done ? 'checked' : ''
                      }`}
                      onClick={() => toggleTask(task.id)}
                      aria-label={
                        task.done
                          ? `Mark ${task.title} as incomplete`
                          : `Mark ${task.title} as completed`
                      }
                      aria-pressed={task.done}
                      title="Toggle task completion"
                    >
                      {task.done ? '✓' : ''}
                    </button>

                    <div className="task-info">

                      <h3
                        className={
                          task.done ? 'completed-task' : ''
                        }
                      >
                        {task.title}
                      </h3>

                      <span>{task.category}</span>

                    </div>

                    <span
                      className={`status ${
                        task.done ? 'finished' : 'pending'
                      }`}
                    >
                      {task.done ? 'Completed' : 'In progress'}
                    </span>

                    <button
                      type="button"
                      className="edit-button"
                      onClick={() => startEdit(task)}
                      aria-label={`Edit ${task.title}`}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => deleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                    >
                      ×
                    </button>
                  </>

                )}

              </article>

            ))}

            {tasks.length === 0 && (
              <p className="empty-message">
                No tasks yet. Add your first task!
              </p>
            )}

          </div>
        </section>

        {/* Footer */}
        <footer>
          DevTrack · Build better habits, one task at a time.
        </footer>

      </main>
    </div>
  );
}

export default App;
