import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { feedbackAPI } from '../api';

const ratingLabels = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very Good', 5: 'Excellent' };

export default function FeedbackDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    feedbackAPI
      .getById(id)
      .then((res) => setFeedback(res.data))
      .catch(() => setError('Feedback not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this feedback? This cannot be undone.')) return;
    try {
      await feedbackAPI.delete(id);
      navigate('/feedbacks');
    } catch {
      alert('Failed to delete feedback.');
    }
  };

  if (loading) return <div className="loading">Loading...</div>;

  if (error) {
    return (
      <div>
        <div className="alert alert-error">{error}</div>
        <Link to="/feedbacks" className="btn btn-secondary">
          Back to List
        </Link>
      </div>
    );
  }

  const filledStars = '★'.repeat(feedback.rating);
  const emptyStars = '☆'.repeat(5 - feedback.rating);

  return (
    <div>
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <div>
          <h1 className="page-title">Feedback Detail</h1>
          <p className="page-subtitle">Entry #{feedback.feedback_id}</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link to={`/feedbacks/${id}/edit`} className="btn btn-primary">
            Edit
          </Link>
          <button className="btn btn-danger" onClick={handleDelete}>
            Delete
          </button>
          <Link to="/feedbacks" className="btn btn-secondary">
            ← Back
          </Link>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24,
            marginBottom: 28,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
                marginBottom: 6,
              }}
            >
              Participant Name
            </div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>{feedback.participant_name}</div>
          </div>
          <div>
            <div
              style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
                marginBottom: 6,
              }}
            >
              Program / Event
            </div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>{feedback.program_name}</div>
          </div>
        </div>

        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
              marginBottom: 10,
            }}
          >
            Rating
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 30, color: '#f59e0b', letterSpacing: 3 }}>
              {filledStars}
              <span style={{ color: '#d1d5db' }}>{emptyStars}</span>
            </span>
            <span className={`badge badge-${feedback.rating}`} style={{ fontSize: 14 }}>
              {feedback.rating} / 5 — {ratingLabels[feedback.rating]}
            </span>
          </div>
        </div>

        <div style={{ marginBottom: 28 }}>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
              marginBottom: 8,
            }}
          >
            Comments
          </div>
          <div
            style={{
              background: 'var(--surface-2)',
              borderRadius: 'var(--radius-sm)',
              padding: '16px 18px',
              fontSize: 15,
              lineHeight: 1.7,
              color: feedback.comments ? 'var(--text)' : 'var(--text-muted)',
              border: '1px solid var(--border)',
              fontStyle: feedback.comments ? 'normal' : 'italic',
            }}
          >
            {feedback.comments || 'No comments provided.'}
          </div>
        </div>

        <div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
              marginBottom: 6,
            }}
          >
            Submitted At
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>
            {new Date(feedback.submitted_at).toLocaleString()}
          </div>
        </div>
      </div>
    </div>
  );
}
