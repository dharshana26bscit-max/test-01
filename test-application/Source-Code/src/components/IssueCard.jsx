import React from 'react';
import { Bookmark, MapPin, MessageSquare, ThumbsUp } from 'lucide-react';
import { CategoryBadge, StatusBadge, UrgencyBadge } from './Badge.jsx';
import { formatRelativeTime } from '../utils/format.js';

export default function IssueCard({ issue, onOpen, onUpvote, onToggleSave }) {
  return (
    <article className="card issue-card" aria-label={issue.title}>
      <button
        type="button"
        className="issue-card-hit"
        onClick={() => onOpen(issue.id)}
      >
        <div className="issue-media">
          <img
            src={issue.photo}
            alt={`${issue.category} issue at ${issue.location}`}
            loading="lazy"
          />
          <div className="issue-media-badges">
            <CategoryBadge category={issue.category} />
            <StatusBadge status={issue.status} />
          </div>
        </div>
        <div className="issue-body">
          <h3 className="issue-title">{issue.title}</h3>
          <p className="issue-location">
            <MapPin size={15} aria-hidden="true" style={{ color: 'var(--blue-700)', flexShrink: 0 }} />
            <span>{issue.location}</span>
          </p>
          <div className="issue-tags-row">
            <UrgencyBadge urgency={issue.urgency} />
            {issue.isMine && (
              <span className="badge badge--category" style={{ background: '#e0e7ff', color: '#1e3a8a', borderColor: '#a5b4fc' }}>
                My Report
              </span>
            )}
          </div>
        </div>
      </button>

      <div className="issue-footer">
        <div className="issue-action-group">
          <button
            type="button"
            className={`icon-pill-btn ${issue.upvotedByMe ? 'icon-pill-btn--active' : ''}`}
            onClick={() => onUpvote(issue.id)}
            aria-pressed={issue.upvotedByMe}
            aria-label={`Support issue, ${issue.upvotes} supports`}
          >
            <ThumbsUp size={16} aria-hidden="true" />
            <span>{issue.upvotes}</span>
          </button>

          <button
            type="button"
            className={`icon-pill-btn ${issue.saved ? 'icon-pill-btn--active' : ''}`}
            onClick={() => onToggleSave(issue.id)}
            aria-pressed={issue.saved}
            aria-label={issue.saved ? 'Remove from saved' : 'Save issue'}
          >
            <Bookmark size={16} fill={issue.saved ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{issue.saved ? 'Saved' : 'Save'}</span>
          </button>

          <button
            type="button"
            className="icon-pill-btn"
            onClick={() => onOpen(issue.id)}
            aria-label={`View ${issue.comments.length} comments and updates`}
          >
            <MessageSquare size={15} aria-hidden="true" />
            <span>{issue.comments.length}</span>
          </button>
        </div>
        <span className="issue-time">{formatRelativeTime(issue.createdAt)}</span>
      </div>
    </article>
  );
}
