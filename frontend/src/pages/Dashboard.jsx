import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { feedbackAPI } from '../api';

const ratingLabels = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very Good', 5: 'Excellent' };

function RatingBadge({ rating }) {
  return (
    <span className={`badge badge-${rating}`}>
      {'★'.repeat(rating)} {ratingLabels[rating]}
    </span>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    feedbackAPI
      .getStats()
      .then((res) => setStats(res.data))
      .catch(() => setError('Failed to load dashboard data. Make sure the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  const avgRatingLabel = stats.average_rating
    ? ratingLabels[Math.round(stats.average_rating)] || ''
    : 'N/A';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of all collected feedback</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">&#128172;</div>
          <div>
            <div className="stat-value">{stats.total_count}</div>
            <div className="stat-label">Total Feedback</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">&#11088;</div>
          <div>
            <div className="stat-value">{stats.average_rating || '—'}</div>
            <div className="stat-label">Average Rating ({avgRatingLabel})</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">&#128200;</div>
          <div>
            <div className="stat-value">{stats.recent_feedback?.length || 0}</div>
            <div className="stat-label">Recent Entries</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 20,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Recent Feedback</h2>
          <Link to="/feedbacks" className="btn btn-secondary btn-sm">
            View All
          </Link>
        </div>

        {stats.recent_feedback && stats.recent_feedback.length > 0 ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Participant</th>
                  <th>Program</th>
                  <th>Rating</th>
                  <th>Comments</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_feedback.map((fb) => (
                  <tr key={fb.feedback_id}>
                    <td style={{ fontWeight: 600 }}>{fb.participant_name}</td>
                    <td>{fb.program_name}</td>
                    <td>
                      <RatingBadge rating={fb.rating} />
                    </td>
                    <td
                      style={{
                        color: 'var(--text-muted)',
                        maxWidth: 200,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {fb.comments
                        ? fb.comments.slice(0, 60) + (fb.comments.length > 60 ? '...' : '')
                        : '—'}
                    </td>
                    <td style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap', fontSize: 13 }}>
                      {new Date(fb.submitted_at).toLocaleDateString()}
                    </td>
                    <td>
                      <Link
                        to={`/feedbacks/${fb.feedback_id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">&#128172;</div>
            <h3>No feedback yet</h3>
            <p>Be the first to submit feedback!</p>
            <Link to="/submit" className="btn btn-primary" style={{ marginTop: 16 }}>
              Submit Feedback
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
