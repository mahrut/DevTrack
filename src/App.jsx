
import { useState } from 'react';
import './index.css';

function App() {
  const [tasks, setTasks] = useState([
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
  ]);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('Development');

  // Calculate task statistics
  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;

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

                <div
                  className={`task-check ${
                    task.done ? 'checked' : ''
                  }`}
                >
                  {task.done ? '✓' : ''}
                </div>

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

                {/* Delete Button */}
                <button
                  className="delete-button"
                  onClick={() => deleteTask(task.id)}
                  aria-label={`Delete ${task.title}`}
                  title="Delete task"
                  type="button"
                >
                  ×
                </button>

              </article>

            ))}

            {/* Empty State */}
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
