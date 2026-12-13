import { Link, useSearchParams } from 'react-router-dom';
import { ListFilter, PlusCircle, RotateCcw, Search } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import { CATEGORIES, PRIORITIES, STATUSES } from '../utils/dateUtils';

export default function TasksPage() {
  const { tasks, completeTask, reopenTask, deleteTask, resetSampleTasks } = useTasks();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const priorityFilter = searchParams.get('priority') || 'All';
  const categoryFilter = searchParams.get('category') || 'All';
  const statusFilter = searchParams.get('status') || 'All';

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  function clearFilters() {
    setSearchParams({}, { replace: true });
  }

  const filteredTasks = tasks.filter((task) => {
    if (priorityFilter !== 'All' && task.priority !== priorityFilter) return false;
    if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
    if (statusFilter !== 'All' && task.status !== statusFilter) return false;
    if (query.trim()) {
      const needle = query.trim().toLowerCase();
      const haystack = `${task.id} ${task.header} ${task.description}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  const hasActiveFilters =
    Boolean(query.trim()) ||
    priorityFilter !== 'All' ||
    categoryFilter !== 'All' ||
    statusFilter !== 'All';

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tasks</h1>
          <p className="page-subtitle">
            Create, filter, update, complete, and delete tasks. Filters stay synced with URL query parameters.
          </p>
        </div>
        <div className="header-actions">
          {tasks.length === 0 && (
            <button type="button" className="btn btn-secondary" onClick={resetSampleTasks}>
              <RotateCcw size={15} />
              Restore Sample Tasks
            </button>
          )}
          <Link to="/tasks/new" className="btn btn-primary">
            <PlusCircle size={15} />
            Add Task
          </Link>
        </div>
      </div>

      <section className="filter-bar" aria-label="Filter tasks">
        <div className="input-wrap">
          <Search size={15} className="input-icon" />
          <input
            type="search"
            className="form-input"
            placeholder="Search by header, description, or ID..."
            value={query}
            onChange={(e) => updateParam('q', e.target.value)}
            aria-label="Search tasks"
          />
        </div>

        <select
          className="form-select"
          value={priorityFilter}
          onChange={(e) => updateParam('priority', e.target.value)}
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
          className="form-select"
          value={categoryFilter}
          onChange={(e) => updateParam('category', e.target.value)}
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
          className="form-select"
          value={statusFilter}
          onChange={(e) => updateParam('status', e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
        >
          Reset
        </button>
      </section>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
          Showing <strong>{filteredTasks.length}</strong> of <strong>{tasks.length}</strong> tasks
        </span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {['All', ...STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              className={`btn btn-sm ${statusFilter === status ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => updateParam('status', status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {filteredTasks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <ListFilter size={22} />
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700 }}>No matching tasks found</h3>
          <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', maxWidth: '420px' }}>
            Try adjusting your search or filter selections, or create a brand new task.
          </p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            {hasActiveFilters && (
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear Filters
              </button>
            )}
            <Link to="/tasks/new" className="btn btn-primary">
              <PlusCircle size={15} />
              Add Task
            </Link>
          </div>
        </div>
      ) : (
        <div className="task-list">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onComplete={completeTask}
              onReopen={(id) => reopenTask(id, 'Pending')}
              onDelete={deleteTask}
            />
          ))}
        </div>
      )}
    </>
  );
}
