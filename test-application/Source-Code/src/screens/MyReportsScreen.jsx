import React, { useMemo, useState } from 'react';
import { Bookmark, ClipboardCheck, FolderHeart, PlusCircle } from 'lucide-react';
import { STATUSES } from '../data/constants.js';
import IssueCard from '../components/IssueCard.jsx';
import { formatRelativeTime, getAuditGrade } from '../utils/format.js';

export default function MyReportsScreen({
  issues,
  audits,
  onOpenIssue,
  onUpvote,
  onToggleSave,
  onGoReport,
  onGoHome,
  onGoActivity,
}) {
  const [segment, setSegment] = useState('mine');
  const [statusFilter, setStatusFilter] = useState('All');

  const myIssues = useMemo(() => issues.filter((i) => i.isMine), [issues]);
  const savedIssues = useMemo(() => issues.filter((i) => i.saved), [issues]);

  const myStats = useMemo(() => {
    return {
      pending: myIssues.filter((i) => i.status === 'Pending').length,
      inProgress: myIssues.filter((i) => i.status === 'In Progress').length,
      resolved: myIssues.filter((i) => i.status === 'Resolved').length,
    };
  }, [myIssues]);

  const visibleList = useMemo(() => {
    const base = segment === 'mine' ? myIssues : savedIssues;
    if (statusFilter === 'All') return base;
    return base.filter((i) => i.status === statusFilter);
  }, [segment, myIssues, savedIssues, statusFilter]);

  return (
    <div>
      {/* Segmented Switch */}
      <div className="segmented" role="tablist" aria-label="View submitted or saved reports">
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'mine'}
          className={`seg-btn ${segment === 'mine' ? 'seg-btn--active' : ''}`}
          onClick={() => setSegment('mine')}
        >
          <FolderHeart size={18} aria-hidden="true" />
          My Reports ({myIssues.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={segment === 'saved'}
          className={`seg-btn ${segment === 'saved' ? 'seg-btn--active' : ''}`}
          onClick={() => setSegment('saved')}
        >
          <Bookmark size={18} aria-hidden="true" />
          Saved ({savedIssues.length})
        </button>
      </div>

      {/* Progress Summary */}
      <section className="hero-card" style={{ marginTop: 14 }} aria-label="My report status summary">
        <div className="hero-top">
          <div>
            <h2>{segment === 'mine' ? 'Your Report Progress' : 'Saved Progress'}</h2>
            <p>
              {segment === 'mine'
                ? 'Track every issue you submitted from pending to resolved.'
                : 'Quickly revisit neighbourhood issues you bookmarked.'}
            </p>
          </div>
        </div>
        <div className="stats-row">
          <div className="stat-tile">
            <span className="stat-num stat-num--pending">{myStats.pending}</span>
            <span className="stat-label">My Pending</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num stat-num--progress">{myStats.inProgress}</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num stat-num--resolved">{myStats.resolved}</span>
            <span className="stat-label">Resolved</span>
          </div>
        </div>
      </section>

      {/* Quick Status Filter */}
      <div className="chip-scroll" role="group" aria-label="Filter reports by status" style={{ marginTop: 12 }}>
        <button
          type="button"
          className={`chip ${statusFilter === 'All' ? 'chip--active' : ''}`}
          aria-pressed={statusFilter === 'All'}
          onClick={() => setStatusFilter('All')}
        >
          All
        </button>
        {STATUSES.map((st) => (
          <button
            key={st.id}
            type="button"
            className={`chip ${statusFilter === st.id ? 'chip--active' : ''}`}
            aria-pressed={statusFilter === st.id}
            onClick={() => setStatusFilter(st.id)}
          >
            {st.label}
          </button>
        ))}
      </div>

      {/* Reports List */}
      <div className="issue-list" style={{ marginTop: 10 }}>
        {visibleList.length > 0 ? (
          visibleList.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onOpen={onOpenIssue}
              onUpvote={onUpvote}
              onToggleSave={onToggleSave}
            />
          ))
        ) : (
          <div className="card empty-state">
            <div className="empty-icon">
              {segment === 'mine' ? <PlusCircle size={26} aria-hidden="true" /> : <Bookmark size={26} aria-hidden="true" />}
            </div>
            <h3>
              {segment === 'mine' ? 'No submitted reports here' : 'No saved issues yet'}
            </h3>
            <p>
              {segment === 'mine'
                ? 'Submit your first accessibility report to track repairs and community updates.'
                : 'Tap the Save button on any issue card on the Home screen to bookmark it here.'}
            </p>
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={segment === 'mine' ? onGoReport : onGoHome}
            >
              {segment === 'mine' ? 'Report an Issue' : 'Browse Issues'}
            </button>
          </div>
        )}
      </div>

      {/* Street Checks Summary Card */}
      <section className="card" style={{ padding: 14, marginTop: 18 }} aria-label="Completed street checks">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800 }}>
              Street Accessibility Checks ({audits.length})
            </h3>
            <p className="muted-text" style={{ margin: '2px 0 0', fontSize: '0.8rem' }}>
              {audits.length > 0
                ? `Latest: ${audits[0].streetName} · ${audits[0].score}% (${getAuditGrade(audits[0].score).label})`
                : 'Complete your first street walk-through audit.'}
            </p>
          </div>
          <button type="button" className="btn btn--secondary btn--sm" onClick={onGoActivity}>
            <ClipboardCheck size={16} aria-hidden="true" />
            Open
          </button>
        </div>
        {audits.length > 0 && (
          <p className="muted-text" style={{ margin: '8px 0 0', fontSize: '0.75rem' }}>
            Last checked {formatRelativeTime(audits[0].completedAt)}
          </p>
        )}
      </section>
    </div>
  );
}
