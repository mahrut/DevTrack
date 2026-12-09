
import { useEffect, useState } from 'react';
import './index.css';

const STORAGE_KEY = 'devtrack-tasks';

const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Complete React fundamentals',
    category: 'Learning',
    priority: 'High',
    done: true,
  },
  {
    id: 2,
    title: 'Build a personal portfolio',
    category: 'Development',
    priority: 'High',
    done: false,
  },
  {
    id: 3,
    title: 'Practice JavaScript problems',
    category: 'Practice',
    priority: 'Medium',
    done: false,
  },
];

const PRIORITIES = ['High', 'Medium', 'Low'];
const CATEGORIES = ['Development', 'Learning', 'Practice', 'Personal'];

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem(STORAGE_KEY);

      if (savedTasks === null) {
        return INITIAL_TASKS;
      }

      const parsedTasks = JSON.parse(savedTasks);

      if (!Array.isArray(parsedTasks)) {
        return INITIAL_TASKS;
      }

      return parsedTasks.map((task) => ({
        ...task,
        priority: PRIORITIES.includes(task.priority)
          ? task.priority
          : 'Medium',
      }));
    } catch (error) {
      console.error('Failed to load saved tasks:', error);
      return INITIAL_TASKS;
    }
  });

  const [taskTitle, setTaskTitle] = useState('');
  const [taskCategory, setTaskCategory] = useState('Development');
  const [taskPriority, setTaskPriority] = useState('Medium');

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('Development');
  const [editPriority, setEditPriority] = useState('Medium');

  // Version 1.7: Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Save tasks whenever the task list changes.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Failed to save tasks:', error);
    }
  }, [tasks]);

  const completed = tasks.filter((task) => task.done).length;
  const remaining = tasks.length - completed;

  const completionRate =
    tasks.length === 0
      ? 0
      : Math.round((completed / tasks.length) * 100);

  // Apply all active filters together.
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase());

    const matchesCategory =
      categoryFilter === 'All' || task.category === categoryFilter;

    const matchesPriority =
      priorityFilter === 'All' ||
      (task.priority || 'Medium') === priorityFilter;

    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Completed' && task.done) ||
      (statusFilter === 'In progress' && !task.done);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesPriority &&
      matchesStatus
    );
  });

  const clearFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
  };

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    categoryFilter !== 'All' ||
    priorityFilter !== 'All' ||
    statusFilter !== 'All';

  const addTask = (event) => {
    event.preventDefault();

    const trimmedTitle = taskTitle.trim();

    if (!trimmedTitle) {
      return;
    }

    const newTask = {
      id: Date.now(),
      title: trimmedTitle,
      category: taskCategory,
      priority: taskPriority,
      done: false,
    };

    setTasks((currentTasks) => [...currentTasks, newTask]);
    setTaskTitle('');
    setTaskCategory('Development');
    setTaskPriority('Medium');
  };

  const deleteTask = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId)
    );

    if (editingTaskId === taskId) {
      cancelEdit();
    }
  };

  const toggleTask = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? { ...task, done: !task.done }
          : task
      )
    );
  };

  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(
      PRIORITIES.includes(task.priority) ? task.priority : 'Medium'
    );
  };

  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditTitle('');
    setEditCategory('Development');
    setEditPriority('Medium');
  };

  const saveEdit = (event) => {
    event.preventDefault();

    const trimmedTitle = editTitle.trim();

    if (!trimmedTitle) {
      return;
    }

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === editingTaskId
          ? {
              ...task,
              title: trimmedTitle,
              category: editCategory,
              priority: editPriority,
            }
          : task
      )
    );

    cancelEdit();
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">D</div>
          <h2>DevTrack</h2>
        </div>

        <nav className="sidebar-nav">
          <a href="#dashboard" className="nav-link active">
            <span>▦</span>
            Dashboard
          </a>

          <a href="#tasks" className="nav-link">
            <span>✓</span>
            My Tasks
          </a>

          <a href="#progress" className="nav-link">
            <span>◷</span>
            Progress
          </a>
        </nav>

        <div className="sidebar-footer">
          <p>Stay focused. Keep building.</p>
          <span>DevTrack v1.7</span>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="top-header">
          <div>
            <p className="header-subtitle">Developer Productivity</p>
            <h1>Dashboard</h1>
          </div>
          <div className="user-avatar">M</div>
        </header>

        <section className="welcome-section">
          <div>
            <p className="welcome-label">YOUR WORKSPACE</p>
            <h2>Welcome back, Developer!</h2>
            <p>
              Organize your work, focus on priorities, and make progress.
            </p>
          </div>
          <div className="welcome-icon">✦</div>
        </section>

        <section className="stats-grid" aria-label="Task statistics">
          <article className="stat-card">
            <div className="stat-icon total-icon">▤</div>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
            <span>All your tasks</span>
          </article>

          <article className="stat-card">
            <div className="stat-icon completed-icon">✓</div>
            <p>Completed</p>
            <h2>{completed}</h2>
            <span>Tasks finished</span>
          </article>

          <article className="stat-card">
            <div className="stat-icon remaining-icon">◷</div>
            <p>Remaining</p>
            <h2>{remaining}</h2>
            <span>Tasks to complete</span>
          </article>
        </section>

        <section className="add-task-section">
          <div className="section-heading">
            <div>
              <h2>Add a New Task</h2>
              <p>Create a task and assign its priority.</p>
            </div>
          </div>

          <form className="task-form" onSubmit={addTask}>
            <input
              type="text"
              value={taskTitle}
              onChange={(event) => setTaskTitle(event.target.value)}
              placeholder="What do you need to work on?"
              aria-label="Task title"
              required
            />

            <select
              value={taskCategory}
              onChange={(event) => setTaskCategory(event.target.value)}
              aria-label="Task category"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={taskPriority}
              onChange={(event) => setTaskPriority(event.target.value)}
              aria-label="Task priority"
            >
              {PRIORITIES.map((priority) => (
                <option key={priority} value={priority}>
                  {priority} Priority
                </option>
              ))}
            </select>

            <button type="submit" className="add-button">
              + Add Task
            </button>
          </form>
        </section>

        <section className="tasks-section" id="tasks">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Manage and organize your development activities.</p>
            </div>
            <span className="task-count">
              {filteredTasks.length} of {tasks.length} tasks
            </span>
          </div>

          {/* Version 1.7: Search and filter controls */}
          <div className="task-filters">
            <div className="search-box">
              <span className="search-icon" aria-hidden="true">
                ⌕
              </span>
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search tasks by title..."
                aria-label="Search tasks by title"
              />
            </div>

            <div className="filter-controls">
              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                aria-label="Filter by category"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(event) => setPriorityFilter(event.target.value)}
                aria-label="Filter by priority"
              >
                <option value="All">All Priorities</option>
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority} Priority
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                aria-label="Filter by completion status"
              >
                <option value="All">All Statuses</option>
                <option value="Completed">Completed</option>
                <option value="In progress">In progress</option>
              </select>

              <button
                type="button"
                className="clear-filters-button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                Clear filters
              </button>
            </div>

            <p className="filter-summary" aria-live="polite">
              Showing {filteredTasks.length} of {tasks.length} tasks
              {hasActiveFilters ? ' matching your filters' : ''}
            </p>
          </div>

          <div className="task-list">
            {tasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <h3>No tasks yet</h3>
                <p>Add your first task to get started.</p>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">⌕</div>
                <h3>No matching tasks</h3>
                <p>Try changing your search or filters.</p>
                <button
                  type="button"
                  className="clear-filters-button empty-clear-button"
                  onClick={clearFilters}
                >
                  Clear filters
                </button>
              </div>
            ) : (
              filteredTasks.map((task) => (
                <article className="task-item" key={task.id}>
                  {editingTaskId === task.id ? (
                    <form className="edit-task-form" onSubmit={saveEdit}>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        aria-label="Edit task title"
                        required
                        autoFocus
                      />

                      <select
                        value={editCategory}
                        onChange={(event) =>
                          setEditCategory(event.target.value)
                        }
                        aria-label="Edit task category"
                      >
                        {CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </select>

                      <select
                        value={editPriority}
                        onChange={(event) =>
                          setEditPriority(event.target.value)
                        }
                        aria-label="Edit task priority"
                      >
                        {PRIORITIES.map((priority) => (
                          <option key={priority} value={priority}>
                            {priority} Priority
                          </option>
                        ))}
                      </select>

                      <div className="edit-actions">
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
                      </div>
                    </form>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={`task-check ${task.done ? 'checked' : ''}`}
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

                      <div className="task-details">
                        <h3 className={task.done ? 'task-completed' : ''}>
                          {task.title}
                        </h3>
                        <span className="task-category">
                          {task.category}
                        </span>
                      </div>

                      <span
                        className={`priority-badge priority-${(
                          task.priority || 'Medium'
                        ).toLowerCase()}`}
                      >
                        {task.priority || 'Medium'}
                      </span>

                      <span
                        className={`task-status ${
                          task.done ? 'status-completed' : 'status-pending'
                        }`}
                      >
                        {task.done ? 'Completed' : 'In progress'}
                      </span>

                      <div className="task-actions">
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => startEdit(task)}
                          aria-label={`Edit ${task.title}`}
                          title="Edit task"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => deleteTask(task.id)}
                          aria-label={`Delete ${task.title}`}
                          title="Delete task"
                        >
                          ×
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))
            )}
          </div>
        </section>

        <section className="progress-section" id="progress">
          <div className="section-heading">
            <div>
              <h2>Your Progress</h2>
              <p>Track how much of your work is complete.</p>
            </div>
            <strong className="progress-percentage">
              {completionRate}%
            </strong>
          </div>

          <div
            className="progress-track"
            role="progressbar"
            aria-label="Task completion progress"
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
            {completed} of {tasks.length} tasks completed
          </p>
        </section>

        <footer className="app-footer">
          <p>DevTrack — Build consistently. Improve every day.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
