import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import SubmitFeedback from './pages/SubmitFeedback';
import FeedbackList from './pages/FeedbackList';
import FeedbackDetail from './pages/FeedbackDetail';
import ETLUpload from './pages/ETLUpload';
import Analytics from './pages/Analytics';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-layout">
        <nav className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-icon">FMS</div>
            <span className="brand-name">FeedbackMS</span>
          </div>
          <ul className="nav-links">
            <li>
              <NavLink
                to="/"
                end
                className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
              >
                <span className="nav-icon">📊</span>
                <span>Dashboard</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/submit"
                className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
              >
                <span className="nav-icon">＋</span>
                <span>Submit Feedback</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/feedbacks"
                className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
              >
                <span className="nav-icon">💬</span>
                <span>All Feedback</span>
              </NavLink>
            </li>

            <li className="nav-divider-wrap">
              <div className="nav-divider-label">ETL &amp; Analytics</div>
            </li>

            <li>
              <NavLink
                to="/etl"
                className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
              >
                <span className="nav-icon">⚙️</span>
                <span>ETL Pipeline</span>
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/analytics"
                className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
              >
                <span className="nav-icon">📈</span>
                <span>Analytics</span>
              </NavLink>
            </li>
          </ul>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/"                   element={<Dashboard />} />
            <Route path="/submit"             element={<SubmitFeedback />} />
            <Route path="/feedbacks"          element={<FeedbackList />} />
            <Route path="/feedbacks/:id"      element={<FeedbackDetail />} />
            <Route path="/feedbacks/:id/edit" element={<SubmitFeedback />} />
            <Route path="/etl"                element={<ETLUpload />} />
            <Route path="/analytics"          element={<Analytics />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
