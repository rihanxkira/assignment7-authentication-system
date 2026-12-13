import { AlertCircle, CheckCircle2, Clock, Flag, Folder } from 'lucide-react';

export function PriorityBadge({ priority }) {
  const normalized = (priority || 'Medium').toLowerCase();
  return (
    <span className={`badge badge-priority-${normalized}`}>
      <Flag size={11} />
      {priority}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const normalized = (category || 'Personal').toLowerCase();
  return (
    <span className={`badge badge-category-${normalized}`}>
      <Folder size={11} />
      {category}
    </span>
  );
}

export function StatusBadge({ status }) {
  const normalized = (status || 'Raised').toLowerCase();
  const Icon =
    status === 'Closed' ? CheckCircle2 : status === 'Pending' ? Clock : AlertCircle;

  return (
    <span className={`badge badge-status-${normalized}`}>
      <Icon size={11} />
      {status}
    </span>
  );
}
