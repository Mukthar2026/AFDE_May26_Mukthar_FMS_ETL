import React, { useEffect, useState, useCallback } from 'react';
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

export default function FeedbackList() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [filters, setFilters] = useState({ keyword: '', rating: '', program_name: '' });
  const [isFiltered, setIsFiltered] = useState(false);

  const loadAll = useCallback(() => {
    setLoading(true);
    feedbackAPI
      .getAll()
      .then((res) => setFeedbacks(res.data))
      .catch(() => setFeedbacks([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (filters.keyword) params.keyword = filters.keyword;
    if (filters.rating) params.rating = Number(filters.rating);
    if (filters.program_name) params.program_name = filters.program_name;

    if (!Object.keys(params).length) {
      loadAll();
      setIsFiltered(false);
      return;
    }

    setLoading(true);
    feedbackAPI
      .search(params)
      .then((res) => {
        setFeedbacks(res.data);
        setIsFiltered(true);
      })
      .catch(() => setFeedbacks([]))
      .finally(() => setLoading(false));
  };

  const handleClear = () => {
    setFilters({ keyword: '', rating: '', program_name: '' });
    setIsFiltered(false);
    loadAll();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feedback entry? This action cannot be undone.')) return;
    try {
      await feedbackAPI.delete(id);
      setFeedbacks((prev) => prev.filter((f) => f.feedback_id !== id));
      setSuccessMsg('Feedback deleted successfully.');
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch {
      alert('Failed to delete feedback.');
    }
  };

  return (
    <div>
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <div>
          <h1 className="page-title">All Feedback</h1>
          <p className="page-subtitle">Browse, search, and manage all submitted feedback</p>
        </div>
        <Link to="/submit" className="btn btn-primary">
          + Submit Feedback
        </Link>
      </div>

      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <form className="search-bar" onSubmit={handleSearch}>
        <div className="search-input-wrap">
          <span className="search-icon">&#128269;</span>
          <input
            className="form-input"
            placeholder="Search by name, program, or comments..."
            value={filters.keyword}
            onChange={(e) => setFilters((p) => ({ ...p, keyword: e.target.value }))}
          />
        </div>
        <select
          className="form-input"
          style={{ width: 170 }}
          value={filters.rating}
          onChange={(e) => setFilters((p) => ({ ...p, rating: e.target.value }))}
        >
          <option value="">All Ratings</option>
          {[1, 2, 3, 4, 5].map((r) => (
            <option key={r} value={r}>
              {r} — {ratingLabels[r]}
            </option>
          ))}
        </select>
        <input
          className="form-input"
          style={{ width: 210 }}
          placeholder="Filter by program..."
          value={filters.program_name}
          onChange={(e) => setFilters((p) => ({ ...p, program_name: e.target.value }))}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {isFiltered && (
          <button type="button" className="btn btn-secondary" onClick={handleClear}>
            Clear
          </button>
        )}
      </form>

      <div className="card">
        {loading ? (
          <div className="loading">Loading feedback...</div>
        ) : feedbacks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">&#128172;</div>
            <h3>{isFiltered ? 'No results found' : 'No feedback yet'}</h3>
            <p>
              {isFiltered
                ? 'Try adjusting your search filters.'
                : 'No feedback has been submitted yet.'}
            </p>
            {!isFiltered && (
              <Link to="/submit" className="btn btn-primary" style={{ marginTop: 16 }}>
                Submit First Feedback
              </Link>
            )}
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 16, color: 'var(--text-muted)', fontSize: 13 }}>
              {feedbacks.length} {isFiltered ? 'result(s) found' : 'total entries'}
            </div>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Participant</th>
                    <th>Program / Event</th>
                    <th>Rating</th>
                    <th>Comments</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {feedbacks.map((fb) => (
                    <tr key={fb.feedback_id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                        {fb.feedback_id}
                      </td>
                      <td style={{ fontWeight: 600 }}>{fb.participant_name}</td>
                      <td>{fb.program_name}</td>
                      <td>
                        <RatingBadge rating={fb.rating} />
                      </td>
                      <td
                        style={{
                          color: 'var(--text-muted)',
                          maxWidth: 220,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {fb.comments || '—'}
                      </td>
                      <td
                        style={{
                          color: 'var(--text-muted)',
                          whiteSpace: 'nowrap',
                          fontSize: 13,
                        }}
                      >
                        {new Date(fb.submitted_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link
                            to={`/feedbacks/${fb.feedback_id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            View
                          </Link>
                          <Link
                            to={`/feedbacks/${fb.feedback_id}/edit`}
                            className="btn btn-secondary btn-sm"
                          >
                            Edit
                          </Link>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(fb.feedback_id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
