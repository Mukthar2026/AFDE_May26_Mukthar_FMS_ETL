import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { analyticsAPI } from '../api';

const RATING_COLORS = { 1: '#dc2626', 2: '#ea580c', 3: '#ca8a04', 4: '#16a34a', 5: '#059669' };
const RATING_BG     = { 1: '#fee2e2', 2: '#fed7aa', 3: '#fef9c3', 4: '#dcfce7', 5: '#d1fae5' };

function RatingBar({ rating, count, percentage }) {
  return (
    <div className="rating-bar-row">
      <span className="rating-bar-label">
        {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
      </span>
      <div className="rating-bar-track">
        <div
          className="rating-bar-fill"
          style={{
            width: `${percentage}%`,
            background: RATING_COLORS[rating],
          }}
        />
      </div>
      <span className="rating-bar-pct">{count} ({percentage}%)</span>
    </div>
  );
}

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [clearing, setClearing] = useState(false);

  const load = () => {
    setLoading(true);
    analyticsAPI.getSummary()
      .then(res => setSummary(res.data))
      .catch(() => setError('Failed to load analytics.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDownload = async () => {
    try {
      const res = await analyticsAPI.downloadReport();
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'text/csv' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'feedback_analytics_report.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Download failed.');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear ALL analytics records? This cannot be undone.')) return;
    setClearing(true);
    try {
      await analyticsAPI.clearRecords();
      load();
    } catch {
      alert('Failed to clear records.');
    } finally {
      setClearing(false);
    }
  };

  if (loading) return <div className="loading">Loading analytics...</div>;
  if (error)   return <div className="alert alert-error">{error}</div>;

  const noData = summary.total_records === 0;

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Insights from ETL-imported feedback data</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {!noData && (
            <>
              <button className="btn btn-primary" onClick={handleDownload}>⬇ Download Report</button>
              <button className="btn btn-danger btn-sm" onClick={handleClear} disabled={clearing}>
                {clearing ? 'Clearing...' : 'Clear Data'}
              </button>
            </>
          )}
          <Link to="/etl" className="btn btn-secondary">Run ETL</Link>
        </div>
      </div>

      {noData ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>No analytics data yet</h3>
            <p>Upload a CSV or Excel file through the ETL pipeline to see insights here.</p>
            <Link to="/etl" className="btn btn-primary" style={{ marginTop: 16 }}>
              Go to ETL Upload
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Summary stats */}
          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <div className="stat-card">
              <div className="stat-icon purple">📊</div>
              <div>
                <div className="stat-value">{summary.total_records}</div>
                <div className="stat-label">Total Records</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon blue">⭐</div>
              <div>
                <div className="stat-value">{summary.average_rating}</div>
                <div className="stat-label">Average Rating</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon green">🏫</div>
              <div>
                <div className="stat-value">{summary.program_summary.length}</div>
                <div className="stat-label">Unique Programs</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">📁</div>
              <div>
                <div className="stat-value">{summary.source_files.length}</div>
                <div className="stat-label">Files Imported</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
            {/* Rating distribution */}
            <div className="card">
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Rating Distribution</h2>
              {[5, 4, 3, 2, 1].map(r => {
                const found = summary.rating_distribution.find(d => d.rating === r);
                return (
                  <RatingBar
                    key={r}
                    rating={r}
                    count={found?.count || 0}
                    percentage={found?.percentage || 0}
                  />
                );
              })}
            </div>

            {/* Monthly trend */}
            <div className="card">
              <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Monthly Trend</h2>
              {summary.monthly_trend.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>No date data available.</div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Month</th>
                        <th>Responses</th>
                        <th>Avg Rating</th>
                      </tr>
                    </thead>
                    <tbody>
                      {summary.monthly_trend.map(row => (
                        <tr key={row.year_month}>
                          <td style={{ fontWeight: 600 }}>{row.year_month}</td>
                          <td>{row.count}</td>
                          <td>
                            <span
                              className={`badge badge-${Math.round(row.avg_rating)}`}
                              style={{ fontSize: 12 }}
                            >
                              {row.avg_rating}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Program summary */}
          <div className="card" style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Program Summary</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Program / Event</th>
                    <th>Responses</th>
                    <th>Avg Rating</th>
                    <th>Distribution</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.program_summary.map((p, i) => (
                    <tr key={p.program_name}>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{p.program_name}</td>
                      <td>{p.count}</td>
                      <td>
                        <span
                          className={`badge badge-${Math.round(p.avg_rating)}`}
                          style={{ fontSize: 12 }}
                        >
                          ★ {p.avg_rating}
                        </span>
                      </td>
                      <td style={{ width: 160 }}>
                        <div style={{
                          height: 8,
                          background: '#f1f5f9',
                          borderRadius: 4,
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            height: '100%',
                            width: `${(p.count / summary.total_records * 100).toFixed(1)}%`,
                            background: `linear-gradient(90deg, ${RATING_COLORS[Math.round(p.avg_rating)]}, ${RATING_BG[Math.round(p.avg_rating)]})`,
                            borderRadius: 4,
                          }} />
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                          {(p.count / summary.total_records * 100).toFixed(1)}% of total
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Import history */}
          <div className="card">
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Import History</h2>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>File Name</th>
                    <th>Records Loaded</th>
                    <th>Last Import</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.source_files.map(s => (
                    <tr key={s.filename}>
                      <td style={{ fontFamily: 'monospace', fontSize: 13 }}>📄 {s.filename}</td>
                      <td>{s.count}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                        {new Date(s.imported_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
