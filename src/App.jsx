
import { useEffect, useMemo, useState } from 'react';
import './index.css';

const STORAGE_KEY = 'devtrack-tasks';

const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Complete React fundamentals',
    description: 'Review components, props, state, and hooks.',
    category: 'Learning',
    priority: 'High',
    dueDate: '',
    done: true,
  },
  {
    id: 2,
    title: 'Build a personal portfolio',
    description: 'Create and deploy a responsive portfolio website.',
    category: 'Development',
    priority: 'High',
    dueDate: '',
    done: false,
  },
  {
    id: 3,
    title: 'Practice JavaScript problems',
    description: 'Solve coding challenges and review the solutions.',
    category: 'Practice',
    priority: 'Medium',
    dueDate: '',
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
  { value: 'due-soonest', label: 'Due Date: Earliest First' },
  { value: 'due-latest', label: 'Due Date: Latest First' },
];

const priorityRank = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const PROFILE_STORAGE_KEY = 'devtrack-profile';
const DEFAULT_PROFILE = {
  name: 'Developer',
  role: 'Software Developer',
  bio: 'Building projects, learning new skills, and making consistent progress.',
};

const PREFERENCES_STORAGE_KEY = 'devtrack-preferences';
const NOTIFICATION_READ_KEY = 'devtrack-notification-read';
const NOTIFICATION_DISMISSED_KEY = 'devtrack-notification-dismissed';
const DEFAULT_PREFERENCES = {
  showWelcome: true,
  showStatistics: true,
  showAnalytics: true,
  showDeadlines: true,
  showProgress: true,
};

const getInitials = (name) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'D';
  return words.slice(0, 2).map((word) => word[0].toUpperCase()).join('');
};

// Use local calendar dates rather than UTC date conversion.
const getTodayString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const getDateDifference = (dateString) => {
  if (!dateString) return null;

  const [year, month, day] = dateString.split('-').map(Number);

  if (!year || !month || !day) return null;

  const dueDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Math.round((dueDate - today) / (1000 * 60 * 60 * 24));
};

const formatDate = (dateString) => {
  if (!dateString) return 'No deadline';

  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getDeadlineStatus = (task) => {
  if (task.done) return 'completed';
  if (!task.dueDate) return 'no-date';

  const difference = getDateDifference(task.dueDate);

  if (difference < 0) return 'overdue';
  if (difference === 0) return 'due-today';
  if (difference <= 7) return 'upcoming';

  return 'scheduled';
};

const getDeadlineLabel = (task) => {
  if (task.done) return 'Completed';
  if (!task.dueDate) return 'No deadline';

  const difference = getDateDifference(task.dueDate);

  if (difference < 0) {
    return `Overdue by ${Math.abs(difference)} day(s)`;
  }

  if (difference === 0) return 'Due today';
  if (difference === 1) return 'Due tomorrow';
  if (difference <= 7) return `Due in ${difference} days`;

  return `Due ${formatDate(task.dueDate)}`;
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
        description: typeof task.description === 'string' ? task.description : '',
        priority: PRIORITIES.includes(task.priority)
          ? task.priority
          : 'Medium',
        category: CATEGORIES.includes(task.category)
          ? task.category
          : 'Development',
        dueDate: typeof task.dueDate === 'string' ? task.dueDate : '',
        done: Boolean(task.done),
        dependencyIds: Array.isArray(task.dependencyIds) ? task.dependencyIds : [],
        subtasks: Array.isArray(task.subtasks)
          ? task.subtasks.map((subtask) => ({
              id: subtask.id ?? `${task.id}-${Math.random().toString(36).slice(2, 8)}`,
              title: typeof subtask.title === 'string' ? subtask.title : '',
              done: Boolean(subtask.done),
            })).filter((subtask) => subtask.title.trim())
          : [],
      }));
    } catch (error) {
      console.error('Failed to load tasks:', error);
      return INITIAL_TASKS;
    }
  });

  // Add task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [taskCategory, setTaskCategory] = useState('Development');
  const [taskPriority, setTaskPriority] = useState('Medium');
  const [taskDueDate, setTaskDueDate] = useState('');

  // Edit task form
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] = useState('Development');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editDueDate, setEditDueDate] = useState('');

  // Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deadlineFilter, setDeadlineFilter] = useState('All');

  // Sorting
  const [sortOption, setSortOption] = useState('newest');

  // Version 2.3: persistent dashboard theme
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('devtrack-theme') === 'dark' ? 'dark' : 'light';
    } catch (error) {
      console.error('Failed to load theme:', error);
      return 'light';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('devtrack-theme', theme);
    } catch (error) {
      console.error('Failed to save theme:', error);
    }
  }, [theme]);

  // Version 2.4: editable profile and dashboard personalization
  const [profile, setProfile] = useState(() => {
    try {
      const savedProfile = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (!savedProfile) return DEFAULT_PROFILE;
      const parsedProfile = JSON.parse(savedProfile);
      return {
        name: typeof parsedProfile.name === 'string' ? parsedProfile.name : DEFAULT_PROFILE.name,
        role: typeof parsedProfile.role === 'string' ? parsedProfile.role : DEFAULT_PROFILE.role,
        bio: typeof parsedProfile.bio === 'string' ? parsedProfile.bio : DEFAULT_PROFILE.bio,
      };
    } catch (error) {
      console.error('Failed to load profile:', error);
      return DEFAULT_PROFILE;
    }
  });
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileNameDraft, setProfileNameDraft] = useState(profile.name);
  const [profileRoleDraft, setProfileRoleDraft] = useState(profile.role);
  const [profileBioDraft, setProfileBioDraft] = useState(profile.bio);

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Failed to save profile:', error);
    }
  }, [profile]);

  const openProfileEditor = () => {
    setProfileNameDraft(profile.name);
    setProfileRoleDraft(profile.role);
    setProfileBioDraft(profile.bio);
    setIsProfileModalOpen(true);
  };

  const closeProfileEditor = () => setIsProfileModalOpen(false);

  const saveProfile = (event) => {
    event.preventDefault();
    const trimmedName = profileNameDraft.trim();
    if (!trimmedName) return;

    setProfile({
      name: trimmedName,
      role: profileRoleDraft.trim() || DEFAULT_PROFILE.role,
      bio: profileBioDraft.trim(),
    });
    closeProfileEditor();
  };

  // Version 2.5: dashboard visibility preferences
  const [preferences, setPreferences] = useState(() => {
    try {
      const savedPreferences = localStorage.getItem(PREFERENCES_STORAGE_KEY);
      if (!savedPreferences) return DEFAULT_PREFERENCES;
      const parsedPreferences = JSON.parse(savedPreferences);
      return Object.fromEntries(
        Object.keys(DEFAULT_PREFERENCES).map((key) => [
          key,
          typeof parsedPreferences[key] === 'boolean'
            ? parsedPreferences[key]
            : DEFAULT_PREFERENCES[key],
        ])
      );
    } catch (error) {
      console.error('Failed to load dashboard preferences:', error);
      return DEFAULT_PREFERENCES;
    }
  });
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);

  // Version 2.6: in-app deadline reminders and notification history
  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(NOTIFICATION_READ_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error('Failed to load read notifications:', error);
      return [];
    }
  });
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(NOTIFICATION_DISMISSED_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      console.error('Failed to load dismissed notifications:', error);
      return [];
    }
  });

  // Version 2.7: calendar month and selected day
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(getTodayString);
  // Version 2.8: create tasks from the calendar and reschedule existing tasks.
  const [isCalendarTaskModalOpen, setIsCalendarTaskModalOpen] = useState(false);
  const [calendarTaskMode, setCalendarTaskMode] = useState('create');
  const [calendarTaskId, setCalendarTaskId] = useState(null);
  const [calendarTaskTitle, setCalendarTaskTitle] = useState('');
  const [calendarTaskDescription, setCalendarTaskDescription] = useState('');
  const [calendarTaskCategory, setCalendarTaskCategory] = useState('Development');
  const [calendarTaskPriority, setCalendarTaskPriority] = useState('Medium');
  const [calendarTaskDueDate, setCalendarTaskDueDate] = useState(getTodayString);

  // Version 2.9: task dependencies and subtasks.
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [dependencyCandidateId, setDependencyCandidateId] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to save dashboard preferences:', error);
    }
  }, [preferences]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATION_READ_KEY, JSON.stringify(readNotificationIds));
    } catch (error) {
      console.error('Failed to save read notifications:', error);
    }
  }, [readNotificationIds]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTIFICATION_DISMISSED_KEY, JSON.stringify(dismissedNotificationIds));
    } catch (error) {
      console.error('Failed to save dismissed notifications:', error);
    }
  }, [dismissedNotificationIds]);

  const closeNotifications = () => setIsNotificationModalOpen(false);
  const markAllNotificationsRead = () => {
    setReadNotificationIds((current) => [
      ...new Set([...current, ...notifications.map((notification) => notification.id)]),
    ]);
  };
  const dismissNotification = (notificationId) => {
    setDismissedNotificationIds((current) => [...new Set([...current, notificationId])]);
  };

  const closeSettings = () => setIsSettingsModalOpen(false);
  const resetPreferences = () => setPreferences(DEFAULT_PREFERENCES);

  // Close settings with Escape and prevent background scrolling.
  useEffect(() => {
    if (!isSettingsModalOpen) return undefined;

    const handleSettingsKeyDown = (event) => {
      if (event.key === 'Escape') closeSettings();
    };

    window.addEventListener('keydown', handleSettingsKeyDown);
    document.body.classList.add('task-modal-open');

    return () => {
      window.removeEventListener('keydown', handleSettingsKeyDown);
      document.body.classList.remove('task-modal-open');
    };
  }, [isSettingsModalOpen]);

  useEffect(() => {
    if (!isNotificationModalOpen) return undefined;
    const handleNotificationKeyDown = (event) => {
      if (event.key === 'Escape') closeNotifications();
    };
    window.addEventListener('keydown', handleNotificationKeyDown);
    document.body.classList.add('task-modal-open');
    return () => {
      window.removeEventListener('keydown', handleNotificationKeyDown);
      document.body.classList.remove('task-modal-open');
    };
  }, [isNotificationModalOpen]);

  const toggleTheme = () => {
    setTheme((currentTheme) => currentTheme === 'light' ? 'dark' : 'light');
  };

  // Version 2.2: selected task for the details modal
  const [viewingTaskId, setViewingTaskId] = useState(null);
  const viewingTask = tasks.find((task) => task.id === viewingTaskId) || null;

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return [
      ...Array(firstWeekday).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];
  }, [calendarMonth]);

  const selectedDateTasks = tasks.filter(
    (task) => task.dueDate === selectedCalendarDate
  );
  const selectedDateLabel = selectedCalendarDate
    ? formatDate(selectedCalendarDate)
    : 'Selected day';

  const changeCalendarMonth = (amount) => {
    setCalendarMonth((current) =>
      new Date(current.getFullYear(), current.getMonth() + amount, 1)
    );
  };

  const goToCalendarToday = () => {
    const today = new Date();
    setCalendarMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedCalendarDate(getTodayString());
  };

  const openCalendarCreateTask = () => {
    setCalendarTaskMode('create');
    setCalendarTaskId(null);
    setCalendarTaskTitle('');
    setCalendarTaskDescription('');
    setCalendarTaskCategory('Development');
    setCalendarTaskPriority('Medium');
    setCalendarTaskDueDate(selectedCalendarDate || getTodayString());
    setIsCalendarTaskModalOpen(true);
  };

  const openCalendarReschedule = (task) => {
    setCalendarTaskMode('reschedule');
    setCalendarTaskId(task.id);
    setCalendarTaskTitle(task.title);
    setCalendarTaskDescription(task.description || '');
    setCalendarTaskCategory(task.category || 'Development');
    setCalendarTaskPriority(task.priority || 'Medium');
    setCalendarTaskDueDate(task.dueDate || selectedCalendarDate || getTodayString());
    setIsCalendarTaskModalOpen(true);
  };

  const closeCalendarTaskModal = () => setIsCalendarTaskModalOpen(false);

  const saveCalendarTask = (event) => {
    event.preventDefault();
    const trimmedTitle = calendarTaskTitle.trim();
    if (!trimmedTitle || !calendarTaskDueDate) return;

    if (calendarTaskMode === 'reschedule') {
      setTasks((currentTasks) => currentTasks.map((task) =>
        task.id === calendarTaskId ? { ...task, dueDate: calendarTaskDueDate } : task
      ));
    } else {
      const newTask = {
        id: Date.now(),
        title: trimmedTitle,
        description: calendarTaskDescription.trim(),
        category: calendarTaskCategory,
        priority: calendarTaskPriority,
        dueDate: calendarTaskDueDate,
        done: false,
        dependencyIds: [],
        subtasks: [],
      };
      setTasks((currentTasks) => [...currentTasks, newTask]);
    }

    setSelectedCalendarDate(calendarTaskDueDate);
    const [year, month] = calendarTaskDueDate.split('-').map(Number);
    setCalendarMonth(new Date(year, month - 1, 1));
    closeCalendarTaskModal();
  };

  const closeTaskDetails = () => setViewingTaskId(null);

  // Close the details modal with Escape and prevent background scrolling.
  useEffect(() => {
    if (!viewingTask) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeTaskDetails();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.classList.add('task-modal-open');

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('task-modal-open');
    };
  }, [viewingTask]);

  // Close the profile editor with Escape and prevent background scrolling.
  useEffect(() => {
    if (!isProfileModalOpen) return undefined;

    const handleProfileKeyDown = (event) => {
      if (event.key === 'Escape') closeProfileEditor();
    };

    window.addEventListener('keydown', handleProfileKeyDown);
    document.body.classList.add('task-modal-open');

    return () => {
      window.removeEventListener('keydown', handleProfileKeyDown);
      document.body.classList.remove('task-modal-open');
    };
  }, [isProfileModalOpen]);

  // Persist tasks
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

  // Version 2.0: Deadline analytics
  const overdueTasks = tasks.filter(
    (task) => !task.done && getDeadlineStatus(task) === 'overdue'
  );

  const dueTodayTasks = tasks.filter(
    (task) => !task.done && getDeadlineStatus(task) === 'due-today'
  );

  const upcomingTasks = tasks.filter(
    (task) => !task.done && getDeadlineStatus(task) === 'upcoming'
  );

  const scheduledTasks = tasks.filter(
    (task) => !task.done && getDeadlineStatus(task) === 'scheduled'
  );

  const noDeadlineTasks = tasks.filter(
    (task) => !task.done && !task.dueDate
  );

  // Build reminders from active tasks. Notifications update when tasks or dates change.
  const notifications = useMemo(() => tasks
    .filter((task) => !task.done && task.dueDate)
    .map((task) => {
      const difference = getDateDifference(task.dueDate);
      if (difference < 0) {
        return {
          id: `${task.id}-overdue-${task.dueDate}`,
          taskId: task.id,
          type: 'overdue',
          title: 'Task is overdue',
          message: `“${task.title}” was due ${formatDate(task.dueDate)}.`,
          dueDate: task.dueDate,
          priority: task.priority,
        };
      }
      if (difference === 0) {
        return {
          id: `${task.id}-today-${task.dueDate}`,
          taskId: task.id,
          type: 'today',
          title: 'Task due today',
          message: `“${task.title}” needs your attention today.`,
          dueDate: task.dueDate,
          priority: task.priority,
        };
      }
      if (difference <= 3) {
        return {
          id: `${task.id}-soon-${task.dueDate}`,
          taskId: task.id,
          type: 'upcoming',
          title: difference === 1 ? 'Task due tomorrow' : 'Upcoming deadline',
          message: `“${task.title}” is due ${difference === 1 ? 'tomorrow' : `in ${difference} days`}.`,
          dueDate: task.dueDate,
          priority: task.priority,
        };
      }
      return null;
    })
    .filter(Boolean)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate)), [tasks]);

  const visibleNotifications = notifications.filter(
    (notification) => !dismissedNotificationIds.includes(notification.id)
  );
  const unreadNotificationCount = visibleNotifications.filter(
    (notification) => !readNotificationIds.includes(notification.id)
  ).length;

  // Search, filter and sort
  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      const searchableText = `${task.title} ${task.description || ''}`.toLowerCase();
      const matchesSearch = searchableText.includes(normalizedSearch);

      const matchesCategory =
        categoryFilter === 'All' || task.category === categoryFilter;

      const matchesPriority =
        priorityFilter === 'All' || task.priority === priorityFilter;

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Completed' && task.done) ||
        (statusFilter === 'In progress' && !task.done);

      const deadlineStatus = getDeadlineStatus(task);

      const matchesDeadline =
        deadlineFilter === 'All' ||
        (deadlineFilter === 'Overdue' && deadlineStatus === 'overdue') ||
        (deadlineFilter === 'Due today' && deadlineStatus === 'due-today') ||
        (deadlineFilter === 'Upcoming' && deadlineStatus === 'upcoming') ||
        (deadlineFilter === 'Scheduled' && deadlineStatus === 'scheduled') ||
        (deadlineFilter === 'No deadline' && deadlineStatus === 'no-date');

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPriority &&
        matchesStatus &&
        matchesDeadline
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortOption) {
        case 'oldest':
          return a.id - b.id;

        case 'priority-high':
          return priorityRank[b.priority] - priorityRank[a.priority] ||
            b.id - a.id;

        case 'priority-low':
          return priorityRank[a.priority] - priorityRank[b.priority] ||
            b.id - a.id;

        case 'name-asc':
          return a.title.localeCompare(b.title);

        case 'name-desc':
          return b.title.localeCompare(a.title);

        case 'incomplete-first':
          return Number(a.done) - Number(b.done);

        case 'completed-first':
          return Number(b.done) - Number(a.done);

        case 'due-soonest':
          if (!a.dueDate && !b.dueDate) return b.id - a.id;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);

        case 'due-latest':
          if (!a.dueDate && !b.dueDate) return b.id - a.id;
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return b.dueDate.localeCompare(a.dueDate);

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
    deadlineFilter,
    sortOption,
  ]);

  const resetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setPriorityFilter('All');
    setStatusFilter('All');
    setDeadlineFilter('All');
    setSortOption('newest');
  };

  // Priority analytics
  const priorityStats = PRIORITIES.map((priority) => {
    const matchingTasks = tasks.filter(
      (task) => task.priority === priority
    );

    const completedCount = matchingTasks.filter(
      (task) => task.done
    ).length;

    return {
      name: priority,
      total: matchingTasks.length,
      completed: completedCount,
      remaining: matchingTasks.length - completedCount,
      percentage:
        totalTasks === 0
          ? 0
          : Math.round((matchingTasks.length / totalTasks) * 100),
    };
  });

  // Category analytics
  const categoryStats = CATEGORIES.map((category) => {
    const matchingTasks = tasks.filter(
      (task) => task.category === category
    );

    const completedCount = matchingTasks.filter(
      (task) => task.done
    ).length;

    return {
      name: category,
      total: matchingTasks.length,
      completed: completedCount,
      remaining: matchingTasks.length - completedCount,
      percentage:
        totalTasks === 0
          ? 0
          : Math.round((matchingTasks.length / totalTasks) * 100),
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
      description: taskDescription.trim(),
      category: taskCategory,
      priority: taskPriority,
      dueDate: taskDueDate,
      done: false,
      dependencyIds: [],
      subtasks: [],
    };

    setTasks((currentTasks) => [...currentTasks, newTask]);

    setTaskTitle('');
    setTaskDescription('');
    setTaskCategory('Development');
    setTaskPriority('Medium');
    setTaskDueDate('');
  };

  // Version 2.9: dependency and subtask helpers.
  const getTaskById = (taskId) => tasks.find((task) => String(task.id) === String(taskId));

  const taskHasDependencyPath = (startTaskId, targetTaskId, visited = new Set()) => {
    if (String(startTaskId) === String(targetTaskId)) return true;
    if (visited.has(String(startTaskId))) return false;
    visited.add(String(startTaskId));
    const current = getTaskById(startTaskId);
    return (current?.dependencyIds || []).some((dependencyId) =>
      taskHasDependencyPath(dependencyId, targetTaskId, visited)
    );
  };

  const addDependency = () => {
    if (!viewingTask || !dependencyCandidateId) return;
    const candidate = getTaskById(dependencyCandidateId);
    if (!candidate || String(candidate.id) === String(viewingTask.id)) return;
    if ((viewingTask.dependencyIds || []).some((id) => String(id) === String(candidate.id))) return;
    if (taskHasDependencyPath(candidate.id, viewingTask.id)) {
      window.alert('This dependency would create a cycle. Choose a different task.');
      return;
    }
    setTasks((current) => current.map((task) =>
      task.id === viewingTask.id
        ? { ...task, dependencyIds: [...(task.dependencyIds || []), candidate.id] }
        : task
    ));
    setDependencyCandidateId('');
  };

  const removeDependency = (dependencyId) => {
    if (!viewingTask) return;
    setTasks((current) => current.map((task) =>
      task.id === viewingTask.id
        ? { ...task, dependencyIds: (task.dependencyIds || []).filter((id) => String(id) !== String(dependencyId)) }
        : task
    ));
  };

  const addSubtask = (event) => {
    event.preventDefault();
    const title = newSubtaskTitle.trim();
    if (!viewingTask || !title) return;
    setTasks((current) => current.map((task) =>
      task.id === viewingTask.id
        ? { ...task, subtasks: [...(task.subtasks || []), { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title, done: false }] }
        : task
    ));
    setNewSubtaskTitle('');
  };

  const toggleSubtask = (subtaskId) => {
    if (!viewingTask) return;
    setTasks((current) => current.map((task) =>
      task.id === viewingTask.id
        ? { ...task, subtasks: (task.subtasks || []).map((subtask) => subtask.id === subtaskId ? { ...subtask, done: !subtask.done } : subtask) }
        : task
    ));
  };

  const deleteSubtask = (subtaskId) => {
    if (!viewingTask) return;
    setTasks((current) => current.map((task) =>
      task.id === viewingTask.id
        ? { ...task, subtasks: (task.subtasks || []).filter((subtask) => subtask.id !== subtaskId) }
        : task
    ));
  };

  // Delete task
  const deleteTask = (taskId) => {
    setTasks((currentTasks) =>
      currentTasks
        .filter((task) => task.id !== taskId)
        .map((task) => ({
          ...task,
          dependencyIds: (task.dependencyIds || []).filter((id) => String(id) !== String(taskId)),
        }))
    );

    if (editingTaskId === taskId) cancelEdit();
    if (viewingTaskId === taskId) closeTaskDetails();
  };

  // Toggle completion
  const toggleTask = (taskId) => {
    const targetTask = getTaskById(taskId);
    if (!targetTask) return;
    if (!targetTask.done) {
      const blockedBy = (targetTask.dependencyIds || [])
        .map((id) => getTaskById(id))
        .filter((dependency) => dependency && !dependency.done);
      if (blockedBy.length) {
        window.alert(`Complete these prerequisite task(s) first: ${blockedBy.map((task) => task.title).join(', ')}`);
        return;
      }
    }
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, done: !task.done } : task
      )
    );
  };

  // Start editing
  const startEdit = (task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditCategory(task.category);
    setEditPriority(task.priority || 'Medium');
    setEditDueDate(task.dueDate || '');
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditTitle('');
    setEditDescription('');
    setEditCategory('Development');
    setEditPriority('Medium');
    setEditDueDate('');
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
              description: editDescription.trim(),
              category: editCategory,
              priority: editPriority,
              dueDate: editDueDate,
            }
          : task
      )
    );

    cancelEdit();
  };

  return (
    <div className="app-container" data-theme={theme}>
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
          <a href="#calendar" className="nav-link">
            <span>▦</span>
            Calendar
          </a>
          {preferences.showAnalytics && (
            <a href="#analytics" className="nav-link">
              <span>▥</span>
              Analytics
            </a>
          )}
          {preferences.showDeadlines && (
            <a href="#deadlines" className="nav-link">
              <span>◷</span>
              Deadlines
            </a>
          )}
          {preferences.showProgress && (
            <a href="#progress" className="nav-link">
              <span>◴</span>
              Progress
            </a>
          )}
        </nav>

        <div className="sidebar-footer">
          <p>Stay focused. Keep building.</p>
          <span>DevTrack v2.8</span>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="top-header">
          <div>
            <p className="header-subtitle">Developer Productivity</p>
            <h1>Dashboard</h1>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="notification-trigger-button"
              onClick={() => setIsNotificationModalOpen(true)}
              aria-label={`Open notifications${unreadNotificationCount ? `, ${unreadNotificationCount} unread` : ''}`}
              title="Task reminders and notifications"
            >
              <span aria-hidden="true">🔔</span>
              <span>Notifications</span>
              {unreadNotificationCount > 0 && (
                <span className="notification-count">{unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}</span>
              )}
            </button>
            <button
              type="button"
              className="settings-trigger-button"
              onClick={() => setIsSettingsModalOpen(true)}
              aria-label="Open dashboard settings"
              title="Dashboard settings"
            >
              <span aria-hidden="true">⚙</span>
              <span>Settings</span>
            </button>
            <button
              type="button"
              className="theme-toggle-button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              aria-pressed={theme === 'dark'}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
              <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>
            </button>
            <button
              type="button"
              className="profile-edit-trigger"
              onClick={openProfileEditor}
              aria-label="Edit your profile"
              title="Edit your profile"
            >
              <span className="user-avatar">{getInitials(profile.name)}</span>
              <span className="profile-trigger-label">Edit profile</span>
            </button>
          </div>
        </header>

        {preferences.showWelcome && (
        <section className="welcome-section">
          <div>
            <p className="welcome-label">YOUR WORKSPACE</p>
            <h2>Welcome back, {profile.name}!</h2>
            <p className="welcome-role">{profile.role}</p>
            <p>
              {profile.bio || 'Plan your work, manage deadlines, and make consistent progress.'}
            </p>
          </div>
          <div className="welcome-icon">✦</div>
        </section>
        )}

        {/* General statistics */}
        {preferences.showStatistics && (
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
        )}

        {/* Analytics */}
        {preferences.showAnalytics && (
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
              <p>{completed} completed out of {totalTasks} tasks</p>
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
                <p className="analytics-empty">No category data available yet.</p>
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
        )}

        {/* Version 2.7: Task calendar and monthly planning */}
        <section className="calendar-section" id="calendar">
          <div className="section-heading">
            <div>
              <h2>Task Calendar</h2>
              <p>Plan your month and see which days have scheduled tasks.</p>
            </div>
            <button type="button" className="calendar-today-button" onClick={goToCalendarToday}>
              Today
            </button>
          </div>

          <div className="calendar-layout">
            <article className="calendar-panel">
              <div className="calendar-toolbar">
                <button type="button" className="calendar-nav-button" onClick={() => changeCalendarMonth(-1)} aria-label="Previous month">‹</button>
                <h3>{calendarMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</h3>
                <button type="button" className="calendar-nav-button" onClick={() => changeCalendarMonth(1)} aria-label="Next month">›</button>
              </div>

              <div className="calendar-grid calendar-weekdays" aria-hidden="true">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="calendar-grid calendar-days">
                {calendarDays.map((day, index) => {
                  if (day === null) return <span className="calendar-day-empty" key={`empty-${index}`} />;
                  const dateKey = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const dayTasks = tasks.filter((task) => task.dueDate === dateKey);
                  const isToday = dateKey === getTodayString();
                  const isSelected = dateKey === selectedCalendarDate;
                  return (
                    <button
                      type="button"
                      key={dateKey}
                      className={`calendar-day ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${dayTasks.length ? 'has-tasks' : ''}`}
                      onClick={() => setSelectedCalendarDate(dateKey)}
                      aria-label={`${formatDate(dateKey)}, ${dayTasks.length} task${dayTasks.length === 1 ? '' : 's'}`}
                      aria-pressed={isSelected}
                    >
                      <span>{day}</span>
                      {dayTasks.length > 0 && <small>{dayTasks.length}</small>}
                    </button>
                  );
                })}
              </div>
              <div className="calendar-legend">
                <span><i className="calendar-legend-today" /> Today</span>
                <span><i className="calendar-legend-task" /> Scheduled tasks</span>
              </div>
            </article>

            <article className="calendar-agenda-panel">
              <div className="calendar-agenda-heading">
                <div>
                  <p>DAILY AGENDA</p>
                  <h3>{selectedDateLabel}</h3>
                </div>
                <div className="calendar-agenda-actions">
                  <span>{selectedDateTasks.length} task{selectedDateTasks.length === 1 ? '' : 's'}</span>
                  <button type="button" className="calendar-add-task-button" onClick={openCalendarCreateTask}>+ Add task</button>
                </div>
              </div>
              {selectedDateTasks.length === 0 ? (
                <div className="calendar-agenda-empty">
                  <span aria-hidden="true">▢</span>
                  <strong>No tasks scheduled</strong>
                  <p>Select another date or add a task with this due date.</p>
                </div>
              ) : (
                <div className="calendar-agenda-list">
                  {selectedDateTasks.map((task) => (
                    <div className="calendar-agenda-row" key={task.id}>
                      <button type="button" className={`calendar-agenda-task ${task.done ? 'is-complete' : ''}`} onClick={() => setViewingTaskId(task.id)}>
                        <span className="calendar-agenda-task-status">{task.done ? '✓' : '○'}</span>
                        <span className="calendar-agenda-task-copy">
                          <strong>{task.title}</strong>
                          <small>{task.category} · {task.priority} priority</small>
                        </span>
                        <span className={`priority-badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                      </button>
                      <button type="button" className="calendar-reschedule-button" onClick={() => openCalendarReschedule(task)} aria-label={`Reschedule ${task.title}`}>Reschedule</button>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </div>
        </section>

        {/* Version 2.0: Deadline overview */}
        {preferences.showDeadlines && (
        <section className="deadline-section" id="deadlines">
          <div className="section-heading">
            <div>
              <h2>Deadline Overview</h2>
              <p>Keep track of upcoming and overdue work.</p>
            </div>
          </div>

          <div className="deadline-summary-grid">
            <article className="deadline-card deadline-overdue">
              <span>Overdue</span>
              <strong>{overdueTasks.length}</strong>
              <p>Incomplete tasks past their deadlines</p>
            </article>

            <article className="deadline-card deadline-today">
              <span>Due Today</span>
              <strong>{dueTodayTasks.length}</strong>
              <p>Tasks that need attention today</p>
            </article>

            <article className="deadline-card deadline-upcoming">
              <span>Upcoming</span>
              <strong>{upcomingTasks.length}</strong>
              <p>Tasks due within seven days</p>
            </article>

            <article className="deadline-card deadline-scheduled">
              <span>Scheduled</span>
              <strong>{scheduledTasks.length}</strong>
              <p>Tasks due after seven days</p>
            </article>
          </div>

          <article className="analytics-panel deadline-attention">
            <div className="analytics-panel-heading">
              <h3>Tasks Needing Attention</h3>
              <span>Overdue and due today</span>
            </div>

            {[...overdueTasks, ...dueTodayTasks].length === 0 ? (
              <p className="analytics-empty">
                No overdue tasks or tasks due today. Great work!
              </p>
            ) : (
              [...overdueTasks, ...dueTodayTasks].map((task) => (
                <div className="deadline-attention-item" key={task.id}>
                  <div>
                    <strong>{task.title}</strong>
                    <span>{task.category} · {task.priority} priority</span>
                  </div>
                  <span
                    className={`deadline-badge deadline-badge-${getDeadlineStatus(task)}`}
                  >
                    {getDeadlineLabel(task)}
                  </span>
                </div>
              ))
            )}
          </article>
        </section>
        )}

        {/* Add task */}
        <section className="add-task-section">
          <div className="section-heading">
            <div>
              <h2>Add a New Task</h2>
              <p>Add a task with notes, priority, and a deadline.</p>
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

            <textarea
              className="task-description-input"
              value={taskDescription}
              onChange={(event) => setTaskDescription(event.target.value)}
              placeholder="Add task notes or a description (optional)..."
              aria-label="Task description"
              rows="2"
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

            <input
              type="date"
              value={taskDueDate}
              min={getTodayString()}
              onChange={(event) => setTaskDueDate(event.target.value)}
              aria-label="Task due date"
            />

            <button type="submit" className="add-button">
              + Add Task
            </button>
          </form>
        </section>

        {/* Search, filters, sorting */}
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
              placeholder="Search by title or description..."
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
              aria-label="Filter by status"
            >
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="In progress">In progress</option>
            </select>

            <select
              value={deadlineFilter}
              onChange={(event) => setDeadlineFilter(event.target.value)}
              aria-label="Filter by deadline"
            >
              <option value="All">All Deadlines</option>
              <option value="Overdue">Overdue</option>
              <option value="Due today">Due Today</option>
              <option value="Upcoming">Upcoming (7 days)</option>
              <option value="Scheduled">Scheduled</option>
              <option value="No deadline">No Deadline</option>
            </select>

            <button
              type="button"
              className="reset-filters-button"
              onClick={resetFilters}
            >
              Reset
            </button>
          </div>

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

                      <textarea
                        className="edit-task-description"
                        value={editDescription}
                        onChange={(event) => setEditDescription(event.target.value)}
                        placeholder="Add task notes or a description (optional)..."
                        aria-label="Edit task description"
                        rows="3"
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

                      <input
                        type="date"
                        value={editDueDate}
                        onChange={(event) =>
                          setEditDueDate(event.target.value)
                        }
                        aria-label="Edit task due date"
                      />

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

                        {task.description && (
                          <p className="task-description">{task.description}</p>
                        )}

                        <span className="task-deadline">
                          <span aria-hidden="true">◷</span>
                          {task.dueDate
                            ? formatDate(task.dueDate)
                            : 'No deadline'}
                        </span>
                      </div>

                      <span
                        className={`priority-badge priority-${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>

                      <span
                        className={`deadline-badge deadline-badge-${getDeadlineStatus(task)}`}
                      >
                        {getDeadlineLabel(task)}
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
                          className="view-details-button"
                          onClick={() => setViewingTaskId(task.id)}
                          aria-label={`View details for ${task.title}`}
                        >
                          Details
                        </button>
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

        {/* Version 2.2: Task details modal */}
        {viewingTask && (
          <div
            className="task-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeTaskDetails();
            }}
          >
            <section
              className="task-details-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="task-modal-title"
            >
              <div className="task-modal-header">
                <div>
                  <p className="task-modal-eyebrow">TASK DETAILS · VERSION 2.9</p>
                  <h2 id="task-modal-title">{viewingTask.title}</h2>
                </div>
                <button
                  type="button"
                  className="task-modal-close"
                  onClick={closeTaskDetails}
                  aria-label="Close task details"
                >
                  ×
                </button>
              </div>

              <div className="task-modal-badges">
                <span className={`priority-badge priority-${viewingTask.priority.toLowerCase()}`}>
                  {viewingTask.priority} Priority
                </span>
                <span className={`task-status ${viewingTask.done ? 'status-completed' : 'status-pending'}`}>
                  {viewingTask.done ? 'Completed' : 'In progress'}
                </span>
                <span className={`deadline-badge deadline-badge-${getDeadlineStatus(viewingTask)}`}>
                  {getDeadlineLabel(viewingTask)}
                </span>
              </div>

              <div className="task-modal-content">
                <div className="task-modal-field">
                  <span className="task-modal-label">Description / Notes</span>
                  <p className="task-modal-description">
                    {viewingTask.description?.trim() || 'No description has been added to this task.'}
                  </p>
                </div>

                <div className="task-modal-info-grid">
                  <div className="task-modal-info-item">
                    <span className="task-modal-label">Category</span>
                    <strong>{viewingTask.category}</strong>
                  </div>
                  <div className="task-modal-info-item">
                    <span className="task-modal-label">Due date</span>
                    <strong>{viewingTask.dueDate ? formatDate(viewingTask.dueDate) : 'No deadline set'}</strong>
                  </div>
                  <div className="task-modal-info-item">
                    <span className="task-modal-label">Task status</span>
                    <strong>{viewingTask.done ? 'Completed' : 'In progress'}</strong>
                  </div>
                </div>

                <section className="task-relationships">
                  <div className="task-relationship-heading">
                    <div>
                      <h3>Task dependencies</h3>
                      <p>These tasks must be completed before this task can be marked complete.</p>
                    </div>
                    <span>{(viewingTask.dependencyIds || []).length}</span>
                  </div>
                  <div className="task-dependency-list">
                    {(viewingTask.dependencyIds || []).length === 0 ? (
                      <p className="task-relationship-empty">No prerequisite tasks added.</p>
                    ) : (
                      viewingTask.dependencyIds.map((dependencyId) => {
                        const dependency = tasks.find((task) => String(task.id) === String(dependencyId));
                        if (!dependency) return null;
                        return (
                          <div className="task-dependency-item" key={dependencyId}>
                            <span className={dependency.done ? 'relationship-done' : 'relationship-pending'}>{dependency.done ? '✓' : '○'}</span>
                            <span>{dependency.title}</span>
                            <small>{dependency.done ? 'Completed' : 'Pending'}</small>
                            <button type="button" onClick={() => removeDependency(dependency.id)} aria-label={`Remove ${dependency.title} dependency`}>×</button>
                          </div>
                        );
                      })
                    )}
                  </div>
                  <div className="task-relationship-add">
                    <select value={dependencyCandidateId} onChange={(event) => setDependencyCandidateId(event.target.value)}>
                      <option value="">Choose a prerequisite task</option>
                      {tasks.filter((task) =>
                        String(task.id) !== String(viewingTask.id) &&
                        !(viewingTask.dependencyIds || []).some((id) => String(id) === String(task.id))
                      ).map((task) => (
                        <option key={task.id} value={task.id} disabled={task.done}>{task.title}{task.done ? ' (completed)' : ''}</option>
                      ))}
                    </select>
                    <button type="button" onClick={addDependency} disabled={!dependencyCandidateId}>Add dependency</button>
                  </div>
                </section>

                <section className="task-relationships">
                  <div className="task-relationship-heading">
                    <div>
                      <h3>Subtasks</h3>
                      <p>Break this task into smaller steps and track each one.</p>
                    </div>
                    <span>{(viewingTask.subtasks || []).filter((item) => item.done).length}/{(viewingTask.subtasks || []).length}</span>
                  </div>
                  <div className="subtask-progress-track">
                    <span style={{ width: `${(viewingTask.subtasks || []).length ? ((viewingTask.subtasks || []).filter((item) => item.done).length / viewingTask.subtasks.length) * 100 : 0}%` }} />
                  </div>
                  <div className="subtask-list">
                    {(viewingTask.subtasks || []).length === 0 ? (
                      <p className="task-relationship-empty">No subtasks yet. Add the first step below.</p>
                    ) : (
                      viewingTask.subtasks.map((subtask) => (
                        <div className={`subtask-item ${subtask.done ? 'is-done' : ''}`} key={subtask.id}>
                          <label>
                            <input type="checkbox" checked={subtask.done} onChange={() => toggleSubtask(subtask.id)} />
                            <span>{subtask.title}</span>
                          </label>
                          <button type="button" onClick={() => deleteSubtask(subtask.id)} aria-label={`Delete subtask ${subtask.title}`}>×</button>
                        </div>
                      ))
                    )}
                  </div>
                  <form className="subtask-add-form" onSubmit={addSubtask}>
                    <input value={newSubtaskTitle} onChange={(event) => setNewSubtaskTitle(event.target.value)} placeholder="Add a subtask..." maxLength={100} aria-label="New subtask title" />
                    <button type="submit" disabled={!newSubtaskTitle.trim()}>Add subtask</button>
                  </form>
                </section>
              </div>

              <div className="task-modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeTaskDetails}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="edit-button"
                  onClick={() => {
                    startEdit(viewingTask);
                    closeTaskDetails();
                    document.getElementById('tasks')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                >
                  Edit Task
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Version 2.4: Profile editor modal */}
        {isProfileModalOpen && (
          <div
            className="profile-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeProfileEditor();
            }}
          >
            <section
              className="profile-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="profile-modal-title"
            >
              <div className="profile-modal-header">
                <div>
                  <p className="profile-modal-eyebrow">YOUR WORKSPACE</p>
                  <h2 id="profile-modal-title">Personalize your profile</h2>
                  <p>Update how your information appears on the dashboard.</p>
                </div>
                <button
                  type="button"
                  className="task-modal-close"
                  onClick={closeProfileEditor}
                  aria-label="Close profile editor"
                >
                  ×
                </button>
              </div>

              <div className="profile-preview">
                <span className="profile-preview-avatar">{getInitials(profileNameDraft || 'Developer')}</span>
                <div>
                  <strong>{profileNameDraft.trim() || 'Your name'}</strong>
                  <span>{profileRoleDraft.trim() || 'Your role'}</span>
                </div>
              </div>

              <form className="profile-form" onSubmit={saveProfile}>
                <label>
                  Display name
                  <input
                    type="text"
                    value={profileNameDraft}
                    onChange={(event) => setProfileNameDraft(event.target.value)}
                    placeholder="Enter your name"
                    maxLength={50}
                    required
                    autoFocus
                  />
                </label>

                <label>
                  Professional role
                  <input
                    type="text"
                    value={profileRoleDraft}
                    onChange={(event) => setProfileRoleDraft(event.target.value)}
                    placeholder="e.g. Software Developer"
                    maxLength={70}
                  />
                </label>

                <label>
                  Short bio / workspace message
                  <textarea
                    value={profileBioDraft}
                    onChange={(event) => setProfileBioDraft(event.target.value)}
                    placeholder="Write a short introduction or motivation..."
                    rows="3"
                    maxLength={180}
                  />
                  <span className="profile-character-count">{profileBioDraft.length}/180</span>
                </label>

                <div className="profile-form-actions">
                  <button type="button" className="cancel-button" onClick={closeProfileEditor}>
                    Cancel
                  </button>
                  <button type="submit" className="save-button">
                    Save profile
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {/* Version 2.6: Task reminders and notifications */}
        {isCalendarTaskModalOpen && (
          <div className="calendar-task-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeCalendarTaskModal(); }}>
            <section className="calendar-task-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-task-modal-title">
              <div className="calendar-task-modal-header">
                <div>
                  <p>DEVTRACK CALENDAR</p>
                  <h2 id="calendar-task-modal-title">{calendarTaskMode === 'create' ? 'Create a scheduled task' : 'Reschedule task'}</h2>
                  <span>{calendarTaskMode === 'create' ? 'Add a task directly to your selected day.' : `Choose a new deadline for “${calendarTaskTitle}”.`}</span>
                </div>
                <button type="button" className="calendar-task-modal-close" onClick={closeCalendarTaskModal} aria-label="Close dialog">×</button>
              </div>

              <form className="calendar-task-form" onSubmit={saveCalendarTask}>
                {calendarTaskMode === 'create' && (
                  <>
                    <label>Task title
                      <input type="text" value={calendarTaskTitle} onChange={(event) => setCalendarTaskTitle(event.target.value)} placeholder="What needs to be done?" required autoFocus maxLength={100} />
                    </label>
                    <label>Description <span>(optional)</span>
                      <textarea value={calendarTaskDescription} onChange={(event) => setCalendarTaskDescription(event.target.value)} placeholder="Add a few details..." rows={3} maxLength={500} />
                    </label>
                    <div className="calendar-task-form-grid">
                      <label>Category
                        <select value={calendarTaskCategory} onChange={(event) => setCalendarTaskCategory(event.target.value)}>
                          {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                        </select>
                      </label>
                      <label>Priority
                        <select value={calendarTaskPriority} onChange={(event) => setCalendarTaskPriority(event.target.value)}>
                          {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
                        </select>
                      </label>
                    </div>
                  </>
                )}
                <label>{calendarTaskMode === 'create' ? 'Due date' : 'New due date'}
                  <input type="date" value={calendarTaskDueDate} onChange={(event) => setCalendarTaskDueDate(event.target.value)} required />
                </label>
                <div className="calendar-task-form-actions">
                  <button type="button" className="calendar-task-cancel" onClick={closeCalendarTaskModal}>Cancel</button>
                  <button type="submit" className="calendar-task-save">{calendarTaskMode === 'create' ? 'Create task' : 'Save new date'}</button>
                </div>
              </form>
            </section>
          </div>
        )}

        {isNotificationModalOpen && (
          <div
            className="notifications-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeNotifications();
            }}
          >
            <section
              className="notifications-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="notifications-modal-title"
            >
              <div className="notifications-modal-header">
                <div>
                  <p className="notifications-modal-eyebrow">STAY ON TRACK</p>
                  <h2 id="notifications-modal-title">Task reminders</h2>
                  <p>Reminders are generated from your task deadlines.</p>
                </div>
                <button type="button" className="task-modal-close" onClick={closeNotifications} aria-label="Close notifications">×</button>
              </div>

              <div className="notifications-toolbar">
                <span>{unreadNotificationCount} unread · {visibleNotifications.length} active</span>
                <button type="button" onClick={markAllNotificationsRead} disabled={unreadNotificationCount === 0}>Mark all as read</button>
              </div>

              <div className="notification-list">
                {visibleNotifications.length === 0 ? (
                  <div className="notifications-empty">
                    <span aria-hidden="true">✓</span>
                    <strong>You're all caught up!</strong>
                    <p>No overdue, due-today, or near-term deadlines right now.</p>
                  </div>
                ) : (
                  visibleNotifications.map((notification) => {
                    const isRead = readNotificationIds.includes(notification.id);
                    return (
                      <article className={`notification-item notification-${notification.type} ${isRead ? 'is-read' : 'is-unread'}`} key={notification.id}>
                        <span className="notification-status-dot" aria-hidden="true" />
                        <button
                          type="button"
                          className="notification-main"
                          onClick={() => {
                            setReadNotificationIds((current) => [...new Set([...current, notification.id])]);
                            closeNotifications();
                            setViewingTaskId(notification.taskId);
                          }}
                        >
                          <strong>{notification.title}</strong>
                          <span>{notification.message}</span>
                          <small>{formatDate(notification.dueDate)} · {notification.priority} priority</small>
                        </button>
                        <button type="button" className="notification-dismiss" onClick={() => dismissNotification(notification.id)} aria-label={`Dismiss ${notification.title}`}>×</button>
                      </article>
                    );
                  })
                )}
              </div>
              <div className="notifications-modal-footer">
                <span>Overdue, due today, and deadlines within 3 days are shown.</span>
                <button type="button" className="save-button" onClick={closeNotifications}>Done</button>
              </div>
            </section>
          </div>
        )}

        {/* Version 2.5: Dashboard settings and preferences */}
        {isSettingsModalOpen && (
          <div
            className="settings-modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeSettings();
            }}
          >
            <section
              className="settings-modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby="settings-modal-title"
            >
              <div className="settings-modal-header">
                <div>
                  <p className="settings-modal-eyebrow">WORKSPACE CONTROL</p>
                  <h2 id="settings-modal-title">Dashboard settings</h2>
                  <p>Choose which sections appear on your dashboard.</p>
                </div>
                <button
                  type="button"
                  className="task-modal-close"
                  onClick={closeSettings}
                  aria-label="Close dashboard settings"
                >
                  ×
                </button>
              </div>

              <div className="settings-preference-list">
                <label className="settings-preference-item">
                  <span><strong>Welcome section</strong><small>Show your profile greeting and workspace message.</small></span>
                  <input type="checkbox" checked={preferences.showWelcome} onChange={(event) => setPreferences((current) => ({ ...current, showWelcome: event.target.checked }))} />
                </label>
                <label className="settings-preference-item">
                  <span><strong>Task statistics</strong><small>Show total, completed, and remaining task cards.</small></span>
                  <input type="checkbox" checked={preferences.showStatistics} onChange={(event) => setPreferences((current) => ({ ...current, showStatistics: event.target.checked }))} />
                </label>
                <label className="settings-preference-item">
                  <span><strong>Analytics</strong><small>Show completion insights and task breakdowns.</small></span>
                  <input type="checkbox" checked={preferences.showAnalytics} onChange={(event) => setPreferences((current) => ({ ...current, showAnalytics: event.target.checked }))} />
                </label>
                <label className="settings-preference-item">
                  <span><strong>Deadline overview</strong><small>Show overdue, due today, and upcoming tasks.</small></span>
                  <input type="checkbox" checked={preferences.showDeadlines} onChange={(event) => setPreferences((current) => ({ ...current, showDeadlines: event.target.checked }))} />
                </label>
                <label className="settings-preference-item">
                  <span><strong>Progress section</strong><small>Show your overall task completion progress.</small></span>
                  <input type="checkbox" checked={preferences.showProgress} onChange={(event) => setPreferences((current) => ({ ...current, showProgress: event.target.checked }))} />
                </label>
              </div>

              <div className="settings-modal-footer">
                <button type="button" className="settings-reset-button" onClick={resetPreferences}>Restore defaults</button>
                <button type="button" className="save-button" onClick={closeSettings}>Done</button>
              </div>
            </section>
          </div>
        )}

        {/* Progress */}
        {preferences.showProgress && (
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
        )}

        <footer className="app-footer">
          <p>DevTrack — Build consistently. Improve every day.</p>
          <span>Version 2.8</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
