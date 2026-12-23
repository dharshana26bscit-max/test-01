import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Clock,
  MapPin,
  Maximize2,
  MessageSquare,
  Send,
  ShieldCheck,
  ThumbsUp,
  Trash2,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { STATUSES } from '../data/constants.js';
import { CategoryBadge, StatusBadge, UrgencyBadge } from '../components/Badge.jsx';
import { formatFullDate, formatRelativeTime } from '../utils/format.js';

export default function DetailsScreen({
  issue,
  onUpvote,
  onToggleSave,
  onUpdateStatus,
  onAddComment,
  onDeleteIssue,
}) {
  const [commentText, setCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('You');
  const [zoomOpen, setZoomOpen] = useState(false);

  if (!issue) {
    return (
      <div className="card empty-state">
        <h3>Issue not found</h3>
        <p>This report may have been removed.</p>
      </div>
    );
  }

  const currentStep = STATUSES.find((s) => s.id === issue.status)?.step ?? 0;

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(issue.id, commentAuthor.trim() || 'Neighbour', commentText.trim());
    setCommentText('');
  };

  return (
    <div>
      {/* Hero Photo */}
      <div className="detail-hero">
        <img src={issue.photo} alt={`${issue.category} issue at ${issue.location}`} />
        <button
          type="button"
          className="zoom-hint-btn"
          onClick={() => setZoomOpen(true)}
          aria-label="Open full screen photo"
        >
          <Maximize2 size={14} aria-hidden="true" />
          Zoom
        </button>
      </div>

      {/* Main Details Card */}
      <section className="card detail-card" aria-label="Issue details">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
          <StatusBadge status={issue.status} />
          <CategoryBadge category={issue.category} />
          <UrgencyBadge urgency={issue.urgency} />
        </div>

        <h1 className="detail-title">{issue.title}</h1>

        <p className="issue-location" style={{ marginTop: 4, fontSize: '0.9rem' }}>
          <MapPin size={17} aria-hidden="true" style={{ color: 'var(--blue-700)', flexShrink: 0 }} />
          <span>{issue.location}</span>
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '6px 14px',
            marginTop: 10,
            fontSize: '0.8rem',
            color: 'var(--text-secondary)',
            fontWeight: 600,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <User size={14} aria-hidden="true" />
            Reported by {issue.reportedBy}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Clock size={14} aria-hidden="true" />
            {formatFullDate(issue.createdAt)}
          </span>
        </div>

        <p className="detail-desc">{issue.description}</p>

        <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn btn--sm ${issue.upvotedByMe ? 'btn--primary' : 'btn--secondary'}`}
            style={{ flex: 1 }}
            aria-pressed={issue.upvotedByMe}
            onClick={() => onUpvote(issue.id)}
          >
            <ThumbsUp size={17} aria-hidden="true" />
            Affected Too ({issue.upvotes})
          </button>
          <button
            type="button"
            className={`btn btn--sm ${issue.saved ? 'btn--primary' : 'btn--subtle'}`}
            aria-pressed={issue.saved}
            onClick={() => onToggleSave(issue.id)}
          >
            <Bookmark size={17} fill={issue.saved ? 'currentColor' : 'none'} aria-hidden="true" />
            {issue.saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </section>

      {/* Status Tracker & Demo Update */}
      <section className="card detail-card" aria-label="Status progress tracker">
        <h2 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800 }}>Status Tracking</h2>
        <p className="muted-text" style={{ margin: '4px 0 0', fontSize: '0.8rem' }}>
          Tap a stage to simulate an official status update (logged automatically below).
        </p>

        <div className="stepper" role="group" aria-label="Update issue status">
          {STATUSES.map((st) => {
            const isCurrent = issue.status === st.id;
            const isDone = currentStep > st.step;
            return (
              <button
                key={st.id}
                type="button"
                className={`step-btn ${isCurrent ? 'step-btn--current' : isDone ? 'step-btn--done' : ''}`}
                aria-pressed={isCurrent}
                onClick={() => {
                  if (!isCurrent) onUpdateStatus(issue.id, st.id);
                }}
              >
                {st.id === 'Pending' && <Clock size={18} aria-hidden="true" />}
                {st.id === 'In Progress' && <Wrench size={18} aria-hidden="true" />}
                {st.id === 'Resolved' && <CheckCircle2 size={18} aria-hidden="true" />}
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Comments & Official Updates */}
      <section className="card detail-card" aria-label="Comments and status updates">
        <h2 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
          <MessageSquare size={18} aria-hidden="true" style={{ color: 'var(--blue-700)' }} />
          Updates & Comments ({issue.comments.length})
        </h2>

        <div className="timeline">
          {[...issue.comments]
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((c) => (
              <article
                key={c.id}
                className={`comment-item ${c.role === 'official' ? 'comment-item--official' : ''}`}
              >
                <div className="comment-head">
                  <span className="comment-author">
                    {c.role === 'official' && (
                      <ShieldCheck size={15} color="#1565C0" aria-hidden="true" />
                    )}
                    {c.author}
                    {c.role === 'official' && (
                      <span className="badge badge--category" style={{ padding: '2px 7px', fontSize: '0.68rem' }}>
                        Update
                      </span>
                    )}
                  </span>
                  <span className="muted-text" style={{ fontSize: '0.74rem' }}>
                    {formatRelativeTime(c.createdAt)}
                  </span>
                </div>
                <p className="comment-text">{c.text}</p>
              </article>
            ))}
        </div>

        <form onSubmit={handleCommentSubmit} className="form-stack" style={{ marginTop: 14, gap: 10 }}>
          <div className="field">
            <label htmlFor="comment-author" className="field-label" style={{ fontSize: '0.82rem' }}>
              Your Name
            </label>
            <input
              id="comment-author"
              type="text"
              className="field-input"
              style={{ minHeight: 44 }}
              value={commentAuthor}
              onChange={(e) => setCommentAuthor(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="comment-text" className="field-label" style={{ fontSize: '0.82rem' }}>
              Add a Comment or Update
            </label>
            <textarea
              id="comment-text"
              className="field-textarea"
              style={{ minHeight: 82 }}
              placeholder="Share extra info, accessibility tips, or a follow-up update..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn btn--primary btn--sm"
            disabled={!commentText.trim()}
          >
            <Send size={16} aria-hidden="true" />
            Post Comment
          </button>
        </form>
      </section>

      {issue.isMine && (
        <div style={{ marginTop: 14 }}>
          <button
            type="button"
            className="btn btn--danger btn--block btn--sm"
            onClick={() => onDeleteIssue(issue.id)}
          >
            <Trash2 size={16} aria-hidden="true" />
            Delete My Report
          </button>
        </div>
      )}

      {/* Photo Lightbox */}
      {zoomOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen issue photo"
          onClick={(e) => {
            if (e.target === e.currentTarget) setZoomOpen(false);
          }}
        >
          <div className="modal-sheet" style={{ maxWidth: 640, padding: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong style={{ fontSize: '0.92rem' }}>{issue.title}</strong>
              <button
                type="button"
                className="btn btn--subtle btn--sm"
                onClick={() => setZoomOpen(false)}
                aria-label="Close photo view"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <img src={issue.photo} alt={issue.title} className="lightbox-img" />
          </div>
        </div>
      )}
    </div>
  );
}
