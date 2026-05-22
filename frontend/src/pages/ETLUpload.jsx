import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { etlAPI } from '../api';

const STAT_CARDS = [
  { key: 'extracted',            label: 'Records Extracted',      icon: '📥', color: 'blue'   },
  { key: 'loaded',               label: 'Records Loaded',         icon: '✅', color: 'green'  },
  { key: 'duplicates_removed',   label: 'Duplicates Removed',     icon: '🔁', color: 'orange' },
  { key: 'invalid_ratings_fixed',label: 'Invalid Ratings Fixed',  icon: '⚠️', color: 'purple' },
  { key: 'missing_fields_dropped',label:'Missing Fields Dropped', icon: '🗑️', color: 'purple' },
];

export default function ETLUpload() {
  const [file, setFile]         = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');
  const inputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    const ext = f.name.split('.').pop().toLowerCase();
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      setError('Only .csv, .xlsx, and .xls files are supported.');
      return;
    }
    setError('');
    setResult(null);
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) { setError('Please select a file first.'); return; }
    setUploading(true);
    setError('');
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await etlAPI.upload(form);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSampleDownload = async () => {
    try {
      const res = await etlAPI.downloadSample();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sample_feedback.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError('Failed to download sample file.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">ETL Pipeline</h1>
        <p className="page-subtitle">Import, transform, and load feedback data from CSV or Excel files</p>
      </div>

      {/* ETL steps banner */}
      <div className="etl-steps">
        {['Extract', 'Transform', 'Load'].map((step, i) => (
          <React.Fragment key={step}>
            <div className="etl-step">
              <div className="etl-step-num">{i + 1}</div>
              <div>
                <div className="etl-step-title">{step}</div>
                <div className="etl-step-desc">
                  {i === 0 && 'Read CSV / Excel'}
                  {i === 1 && 'Validate & clean'}
                  {i === 2 && 'Store to analytics table'}
                </div>
              </div>
            </div>
            {i < 2 && <div className="etl-arrow">→</div>}
          </React.Fragment>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>
        {/* Upload card */}
        <div className="card">
          <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Upload Feedback File</h2>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div
              className={`upload-zone ${dragOver ? 'dragover' : ''} ${file ? 'has-file' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => inputRef.current.click()}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                style={{ display: 'none' }}
                onChange={(e) => handleFile(e.target.files[0])}
              />
              {file ? (
                <>
                  <div className="upload-icon">📄</div>
                  <div className="upload-filename">{file.name}</div>
                  <div className="upload-filesize">
                    {(file.size / 1024).toFixed(1)} KB · Click to change
                  </div>
                </>
              ) : (
                <>
                  <div className="upload-icon">📂</div>
                  <div className="upload-label">Drag & drop your file here</div>
                  <div className="upload-hint">or click to browse</div>
                  <div className="upload-types">Supported: .csv · .xlsx · .xls</div>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={uploading || !file}
                style={{ flex: 1, justifyContent: 'center' }}
              >
                {uploading ? '⚙️ Running Pipeline...' : '▶ Run ETL Pipeline'}
              </button>
              {file && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => { setFile(null); setResult(null); setError(''); }}
                >
                  Clear
                </button>
              )}
            </div>
          </form>

          {/* Result */}
          {result && (
            <div className="etl-result">
              <div className="etl-result-header">
                <span className="etl-result-icon">✅</span>
                <div>
                  <div className="etl-result-title">Pipeline completed successfully</div>
                  <div className="etl-result-file">{result.filename}</div>
                </div>
              </div>
              <div className="etl-stats-grid">
                {STAT_CARDS.map(({ key, label, icon, color }) => (
                  <div key={key} className={`etl-stat etl-stat-${color}`}>
                    <div className="etl-stat-val">{result.stats[key]}</div>
                    <div className="etl-stat-label">{icon} {label}</div>
                  </div>
                ))}
              </div>
              <Link to="/analytics" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }}>
                View Analytics →
              </Link>
            </div>
          )}
        </div>

        {/* Info panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Expected Columns</h3>
            <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)', fontSize: 11, textTransform: 'uppercase' }}>Column</th>
                  <th style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--text-muted)', borderBottom: '1px solid var(--border)', fontSize: 11, textTransform: 'uppercase' }}>Required</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['participant_name', true],
                  ['program_name', true],
                  ['rating (1–5)', true],
                  ['comments', false],
                  ['submitted_at', false],
                ].map(([col, req]) => (
                  <tr key={col}>
                    <td style={{ padding: '7px 8px', fontFamily: 'monospace', fontSize: 12 }}>{col}</td>
                    <td style={{ padding: '7px 8px' }}>
                      <span className={req ? 'badge badge-5' : 'badge badge-3'} style={{ fontSize: 11 }}>
                        {req ? 'Required' : 'Optional'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
              Column aliases like <code>name</code>, <code>training</code>, <code>score</code> are auto-mapped.
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Transformations Applied</h3>
            <ul style={{ fontSize: 13, color: 'var(--text-muted)', paddingLeft: 16, lineHeight: 2 }}>
              <li>Column name normalization</li>
              <li>Whitespace stripping</li>
              <li>Invalid rating correction (clipped to 1–5)</li>
              <li>Missing date defaults to now</li>
              <li>Exact duplicate removal</li>
              <li>Empty required-field row removal</li>
            </ul>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 8 }}>Sample Dataset</h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12 }}>
              Download our 120-record sample CSV to test the pipeline immediately.
            </p>
            <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleSampleDownload}>
              ⬇ Download sample_feedback.csv
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
