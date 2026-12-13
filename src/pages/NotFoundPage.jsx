import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Compass size={22} />
      </div>
      <h1 style={{ fontSize: '20px', fontWeight: 800 }}>Page Not Found</h1>
      <p style={{ fontSize: '13.5px', color: 'var(--text-muted)', maxWidth: '420px' }}>
        The route you navigated to does not exist in this Task Manager application.
      </p>
      <Link to="/dashboard" className="btn btn-primary">
        <ArrowLeft size={15} />
        Return to Dashboard
      </Link>
    </div>
  );
}
