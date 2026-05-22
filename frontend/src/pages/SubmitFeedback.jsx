import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { feedbackAPI } from '../api';

const ratingOptions = [
  { value: 1, label: '1 — Poor' },
  { value: 2, label: '2 — Fair' },
  { value: 3, label: '3 — Good' },
  { value: 4, label: '4 — Very Good' },
  { value: 5, label: '5 — Excellent' },
];

const emptyForm = { participant_name: '', program_name: '', rating: 0, comments: '' };

export default function SubmitFeedback() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    if (isEdit) {
      feedbackAPI
        .getById(id)
        .then((res) =>
          setForm({
            participant_name: res.data.participant_name,
            program_name: res.data.program_name,
            rating: res.data.rating,
            comments: res.data.comments || '',
          })
        )
        .catch(() => setApiError('Failed to load feedback data.'));
    }
  }, [id, isEdit]);

  const validate = () => {
    const e = {};
    if (!form.participant_name.trim()) e.participant_name = 'Participant name is required.';
    if (!form.program_name.trim()) e.program_name = 'Program / Event name is required.';
    if (!form.rating || form.rating < 1 || form.rating > 5)
      e.rating = 'Please select a rating from 1 to 5.';
    return e;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleRating = (val) => {
    setForm((prev) => ({ ...prev, rating: val }));
    setErrors((prev) => ({ ...prev, rating: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setApiError('');
    try {
      const payload = { ...form, rating: Number(form.rating) };
      if (isEdit) {
        await feedbackAPI.update(id, payload);
        setSuccess('Feedback updated successfully!');
        setTimeout(() => navigate(`/feedbacks/${id}`), 1200);
      } else {
        await feedbackAPI.create(payload);
        setSuccess('Feedback submitted successfully!');
        setForm(emptyForm);
        setTimeout(() => navigate('/feedbacks'), 1200);
      }
    } catch (err) {
      setApiError(
        err.response?.data?.detail || 'An error occurred. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">{isEdit ? 'Edit Feedback' : 'Submit Feedback'}</h1>
        <p className="page-subtitle">
          {isEdit
            ? 'Update the feedback entry below'
            : 'Share your experience and help us improve'}
        </p>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        {success && <div className="alert alert-success">{success}</div>}
        {apiError && <div className="alert alert-error">{apiError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label">
              Participant Name <span className="required">*</span>
            </label>
            <input
              name="participant_name"
              value={form.participant_name}
              onChange={handleChange}
              className={`form-input ${errors.participant_name ? 'error' : ''}`}
              placeholder="Enter your full name"
            />
            {errors.participant_name && (
              <div className="form-error">{errors.participant_name}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Training / Event / Product <span className="required">*</span>
            </label>
            <input
              name="program_name"
              value={form.program_name}
              onChange={handleChange}
              className={`form-input ${errors.program_name ? 'error' : ''}`}
              placeholder="e.g. React Workshop, Customer Support, Product XYZ"
            />
            {errors.program_name && (
              <div className="form-error">{errors.program_name}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">
              Rating <span className="required">*</span>
            </label>
            <div className="rating-group">
              {ratingOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.value}
                  className={`rating-btn ${form.rating === opt.value ? 'selected' : ''}`}
                  onClick={() => handleRating(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {errors.rating && <div className="form-error">{errors.rating}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Comments</label>
            <textarea
              name="comments"
              value={form.comments}
              onChange={handleChange}
              className="form-input"
              placeholder="Share your detailed feedback (optional)"
              rows={4}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? isEdit
                  ? 'Updating...'
                  : 'Submitting...'
                : isEdit
                ? 'Update Feedback'
                : 'Submit Feedback'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
