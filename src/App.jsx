
import { useEffect, useMemo, useState } from 'react';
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

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'priority-high', label: 'Priority: High to Low' },
  { value: 'priority-low', label: 'Priority: Low to High' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
  { value: 'incomplete-first', label: 'In Progress First' },
  { value: 'completed-first', label: 'Completed First' },
];

const priorityRank = {
  High: 3,
  Medium: 2,
  Low: 1,
};

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem(STORAGE_KEY);

      if (savedTasks === null) return INITIAL_TASKS;

      const parsedTasks = JSON.parse(savedTasks);

      if (!Array.isArray(parsedTasks)) return INITIAL_TASKS;

      return parsedTasks.map((task) => ({
        ...task,
        priority: PRIORITIES.includes(task.priority)
          ? task.priority
          : 'Medium',
        category: CATEGORIES.includes(task.category)
          ? task.category
          : 'Development',
        done: Boolean(task.done),
      }));
    } catch (error) {
      console.error('Failed to load tasks:', error);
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

  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Version 1.9: Sorting state
  const [sortOption, setSortOption] = useState('newest');

  // Save tasks in LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error('Failed to save tasks:', error);
    }
  }, [tasks]);

  // Dashboard statistics
  const totalTasks = tasks.length;
  const completed = tasks.filter((task) => task.done).length;
  const remaining = totalTasks - completed;

  const completionRate =
    totalTasks === 0 ? 0 : Math.round((completed / totalTasks) * 100);

  // Filter and sort tasks without changing the original array
  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(normalizedSearch);

      const matchesCategory =
        categoryFilter === 'All' || task.category === categoryFilter;

      const matchesPriority =
        priorityFilter === 'All' || task.priority === priorityFilter;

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

    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'oldest':
          return a.id - b.id;

        case 'priority-high':
          return (
            priorityRank[b.priority] - priorityRank[a.priority] ||
            b.id - a.id
          );

        case 'priority-low':
          return (
            priorityRank[a.priority] - priorityRank[b.priority] ||
            b.id - a.id
          );

        case 'name-asc':
          return a.title.localeCompare(b.title);

        case 'name-desc':
          return b.title.localeCompare(a.title);

        case 'incomplete-first':
          return Number(a.done) - Number(b.done);

        case 'completed-first':
          return Number(b.done) - Number(a.done);

        case 'newest':
        default:
          return b.id - a.id;
      }
    });
  }, [
    tasks,
    searchTerm,
    categoryFilter,
    priorityFilter,
    statusFilter,
    sortOption,
  ]);

  const resetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
    setSortOption('newest');
  };

  // Dashboard analytics
  const priorityStats = PRIORITIES.map((priority) => {
    const total = tasks.filter(
      (task) => task.priority === priority
    ).length;

    const completedCount = tasks.filter(
      (task) => task.priority === priority && task.done
    ).length;

    return {
      name: priority,
      total,
      completed: completedCount,
      remaining: total - completedCount,
      percentage:
        totalTasks === 0 ? 0 : Math.round((total / totalTasks) * 100),
    };
  });

  const categoryStats = CATEGORIES.map((category) => {
    const total = tasks.filter(
      (task) => task.category === category
    ).length;

    const completedCount = tasks.filter(
      (task) => task.category === category && task.done
    ).length;

    return {
      name: category,
      total,
      completed: completedCount,
      remaining: total - completedCount,
      percentage:
        totalTasks === 0 ? 0 : Math.round((total / totalTasks) * 100),
    };
  }).filter((category) => category.total > 0);

  const highPriorityRemaining = tasks.filter(
    (task) => task.priority === 'High' && !task.done
  ).length;

  const mediumPriorityRemaining = tasks.filter(
    (task) => task.priority === 'Medium' && !task.done
  ).length;

  const lowPriorityRemaining = tasks.filter(
    (task) => task.priority === 'Low' && !task.done
  ).length;

  // Add task
  const addTask = (event) => {
    event.preventDefault();

    const trimmedTitle = taskTitle.trim();
    if (!trimmedTitle) return;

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

  // Delete task
  const deleteTask = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks.filter((task) => task.id !== taskId)
    );

    if (editingTaskId === taskId) {
      cancelEdit();
    }
  };

  // Toggle task completion
  const toggleTask = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? { ...task, done: !task.done }
          : task
      )
    );
  };

  // Start editing
  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(task.priority || 'Medium');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditTitle('');
    setEditCategory('Development');
    setEditPriority('Medium');
  };

  // Save edited task
  const saveEdit = (event) => {
    event.preventDefault();

    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) return;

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

          <a href="#analytics" className="nav-link">
            <span>▥</span>
            Analytics
          </a>

          <a href="#progress" className="nav-link">
            <span>◷</span>
            Progress
          </a>
        </nav>

        <div className="sidebar-footer">
          <p>Stay focused. Keep building.</p>
          <span>DevTrack v1.9</span>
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
              Organize your work, understand your progress, and keep improving.
            </p>
          </div>
          <div className="welcome-icon">✦</div>
        </section>

        {/* Overview statistics */}
        <section className="stats-grid" aria-label="Task statistics">
          <article className="stat-card">
            <div className="stat-icon total-icon">▤</div>
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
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

        {/* Dashboard analytics */}
        <section className="analytics-section" id="analytics">
          <div className="section-heading">
            <div>
              <h2>Dashboard Analytics</h2>
              <p>Understand your productivity at a glance.</p>
            </div>
          </div>

          <div className="analytics-summary-grid">
            <article className="analytics-card">
              <div className="analytics-card-heading">
                <span>Completion Rate</span>
                <span className="analytics-icon">◔</span>
              </div>
              <h3>{completionRate}%</h3>
              <div className="analytics-progress-track">
                <div
                  className="analytics-progress-fill"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
              <p>
                {completed} completed out of {totalTasks} tasks
              </p>
            </article>

            <article className="analytics-card">
              <div className="analytics-card-heading">
                <span>High Priority Pending</span>
                <span className="analytics-icon">!</span>
              </div>
              <h3>{highPriorityRemaining}</h3>
              <p>High-priority tasks still needing attention.</p>
            </article>

            <article className="analytics-card">
              <div className="analytics-card-heading">
                <span>Productivity Status</span>
                <span className="analytics-icon">↗</span>
              </div>
              <h3>
                {totalTasks === 0
                  ? 'No data'
                  : completionRate === 100
                    ? 'Excellent'
                    : completionRate >= 70
                      ? 'Great'
                      : completionRate >= 40
                        ? 'Making progress'
                        : 'Getting started'}
              </h3>
              <p>Based on your current task completion rate.</p>
            </article>
          </div>

          <div className="analytics-details-grid">
            <article className="analytics-panel">
              <div className="analytics-panel-heading">
                <h3>Priority Breakdown</h3>
                <span>Tasks by priority</span>
              </div>

              {priorityStats.map((item) => (
                <div className="breakdown-item" key={item.name}>
                  <div className="breakdown-label">
                    <span
                      className={`priority-dot priority-dot-${item.name.toLowerCase()}`}
                    />
                    <span>{item.name}</span>
                    <strong>{item.total}</strong>
                  </div>

                  <div className="breakdown-track">
                    <div
                      className={`breakdown-fill breakdown-${item.name.toLowerCase()}`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>

                  <p className="breakdown-caption">
                    {item.completed} completed · {item.remaining} remaining
                  </p>
                </div>
              ))}
            </article>

            <article className="analytics-panel">
              <div className="analytics-panel-heading">
                <h3>Category Breakdown</h3>
                <span>Tasks by category</span>
              </div>

              {categoryStats.length === 0 ? (
                <p className="analytics-empty">
                  No category data available yet.
                </p>
              ) : (
                categoryStats.map((item) => (
                  <div className="breakdown-item" key={item.name}>
                    <div className="breakdown-label">
                      <span>{item.name}</span>
                      <strong>{item.total}</strong>
                    </div>

                    <div className="breakdown-track">
                      <div
                        className="breakdown-fill breakdown-category"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>

                    <p className="breakdown-caption">
                      {item.completed} completed · {item.remaining} remaining
                    </p>
                  </div>
                ))
              )}
            </article>
          </div>

          <article className="analytics-panel priority-insights">
            <div className="analytics-panel-heading">
              <h3>Outstanding Tasks</h3>
              <span>Remaining tasks by priority</span>
            </div>

            <div className="outstanding-grid">
              <div className="outstanding-item outstanding-high">
                <span>High</span>
                <strong>{highPriorityRemaining}</strong>
              </div>

              <div className="outstanding-item outstanding-medium">
                <span>Medium</span>
                <strong>{mediumPriorityRemaining}</strong>
              </div>

              <div className="outstanding-item outstanding-low">
                <span>Low</span>
                <strong>{lowPriorityRemaining}</strong>
              </div>
            </div>
          </article>
        </section>

        {/* Add task */}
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

        {/* Search, filters and sorting */}
        <section className="tasks-section" id="tasks">
          <div className="section-heading">
            <div>
              <h2>My Tasks</h2>
              <p>Search, filter, sort, and manage your activities.</p>
            </div>
            <span className="task-count">
              {filteredTasks.length} of {totalTasks} tasks
            </span>
          </div>

          <div className="task-filters">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search tasks by title..."
              aria-label="Search tasks"
              className="task-search-input"
            />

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
                  {priority}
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
              className="reset-filters-button"
              onClick={resetFilters}
            >
              Reset
            </button>
          </div>

          {/* Version 1.9: Sorting control */}
          <div className="task-sorting">
            <label htmlFor="task-sort">
              <span className="sort-icon">↕</span>
              Sort tasks:
            </label>

            <select
              id="task-sort"
              value={sortOption}
              onChange={(event) => setSortOption(event.target.value)}
              aria-label="Sort tasks"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <span className="sort-result">
              Showing {filteredTasks.length} tasks
            </span>
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">⌕</div>
                <h3>No matching tasks</h3>
                <p>Try another search term or change your filters.</p>
                <button
                  type="button"
                  className="reset-filters-button"
                  onClick={resetFilters}
                >
                  Clear search and filters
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
                        className={`priority-badge priority-${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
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
                      </div>
                    </>
                  )}
                </article>
              ))
            )}
          </div>
        </section>

        {/* Progress */}
        <section className="progress-section" id="progress">
          <div className="section-heading">
            <div>
              <h2>Your Progress</h2>
              <p>Track how much of your work is complete.</p>
            </div>
            <strong className="progress-percentage">{completionRate}%</strong>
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
            {completed} of {totalTasks} tasks completed
          </p>
        </section>

        <footer className="app-footer">
          <p>DevTrack — Build consistently. Improve every day.</p>
          <span>Version 1.9</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
