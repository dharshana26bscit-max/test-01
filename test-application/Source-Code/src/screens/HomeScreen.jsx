import React, { useMemo, useState } from 'react';
import { ClipboardCheck, Filter, PlusCircle, Search, X } from 'lucide-react';
import { CATEGORIES, STATUSES, URGENCY_ORDER } from '../data/constants.js';
import { CategoryIcon } from '../components/Badge.jsx';
import IssueCard from '../components/IssueCard.jsx';
import SafeArea from '../components/SafeArea.jsx';

export default function HomeScreen({
  issues,
  onOpenIssue,
  onUpvote,
  onToggleSave,
  onGoReport,
  onGoActivity,
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const stats = useMemo(() => {
    const pending = issues.filter((i) => i.status === 'Pending').length;
    const inProgress = issues.filter((i) => i.status === 'In Progress').length;
    const resolved = issues.filter((i) => i.status === 'Resolved').length;
    return { total: issues.length, pending, inProgress, resolved };
  }, [issues]);

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = issues.filter((item) => {
      const catOk = category === 'All' || item.category === category;
      const statusOk = status === 'All' || item.status === status;
      const queryOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.status.toLowerCase().includes(q);
      return catOk && statusOk && queryOk;
    });

    return [...matches].sort((a, b) => {
      if (sortBy === 'urgency') {
        return (URGENCY_ORDER[b.urgency] || 0) - (URGENCY_ORDER[a.urgency] || 0);
      }
      if (sortBy === 'upvotes') {
        return b.upvotes - a.upvotes;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [issues, query, category, status, sortBy]);

  const hasFilters = Boolean(query.trim()) || category !== 'All' || status !== 'All';

  const clearFilters = () => {
    setQuery('');
    setCategory('All');
    setStatus('All');
  };

  return (
    /* Top and bottom safe-area insets are applied by AppShell's header and bottom nav to avoid double padding. */
    <SafeArea edges={['left', 'right']} className="home-safe-area">
      {/* Neighbourhood Summary Banner */}
      <section className="hero-card" aria-label="Neighbourhood accessibility overview">
        <div className="hero-top">
          <div>
            <h2>Neighbourhood Pulse</h2>
            <p>Track reported barriers and repairs together in one place.</p>
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={onGoReport}
            style={{ flexShrink: 0 }}
          >
            <PlusCircle size={17} aria-hidden="true" />
            Report
          </button>
        </div>

        <div className="stats-row">
          <div className="stat-tile">
            <span className="stat-num stat-num--pending">{stats.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num stat-num--progress">{stats.inProgress}</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-tile">
            <span className="stat-num stat-num--resolved">{stats.resolved}</span>
            <span className="stat-label">Resolved</span>
          </div>
        </div>

        <button
          type="button"
          className="btn btn--secondary btn--block btn--sm"
          style={{ marginTop: 12 }}
          onClick={onGoActivity}
        >
          <ClipboardCheck size={17} aria-hidden="true" />
          Check Accessibility of Your Street
        </button>
      </section>

      {/* Search */}
      <div className="search-box">
        <label htmlFor="issue-search" className="sr-only">
          Search accessibility issues
        </label>
        <Search size={19} className="search-icon" aria-hidden="true" />
        <input
          id="issue-search"
          type="search"
          className="search-input"
          placeholder="Search ramp, road, park, bus stop..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="search-clear"
            onClick={() => setQuery('')}
            aria-label="Clear search text"
          >
            <X size={18} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="section-heading" style={{ marginTop: 14, marginBottom: 4 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem' }}>
          <Filter size={15} aria-hidden="true" style={{ color: 'var(--blue-700)' }} />
          Filter by Category
        </h3>
      </div>
      <div className="chip-scroll" role="group" aria-label="Filter by category">
        <button
          type="button"
          className={`chip ${category === 'All' ? 'chip--active' : ''}`}
          aria-pressed={category === 'All'}
          onClick={() => setCategory('All')}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`chip ${category === cat.id ? 'chip--active' : ''}`}
            aria-pressed={category === cat.id}
            onClick={() => setCategory(cat.id)}
          >
            <CategoryIcon category={cat.id} size={15} />
            {cat.label}
          </button>
        ))}
      </div>

      {/* Status Filter */}
      <div className="chip-scroll" role="group" aria-label="Filter by status" style={{ marginTop: 4 }}>
        <button
          type="button"
          className={`chip ${status === 'All' ? 'chip--active' : ''}`}
          aria-pressed={status === 'All'}
          onClick={() => setStatus('All')}
        >
          Any Status
        </button>
        {STATUSES.map((st) => (
          <button
            key={st.id}
            type="button"
            className={`chip ${status === st.id ? 'chip--active' : ''}`}
            aria-pressed={status === st.id}
            onClick={() => setStatus(st.id)}
          >
            <span
              className={`status-dot ${
                st.id === 'Pending'
                  ? 'status-dot--pending'
                  : st.id === 'In Progress'
                  ? 'status-dot--progress'
                  : 'status-dot--resolved'
              }`}
              aria-hidden="true"
            />
            {st.label}
          </button>
        ))}
      </div>

      {/* Results count & sort */}
      <div className="filter-meta">
        <span className="muted-text" style={{ fontWeight: 700 }}>
          {filteredIssues.length} {filteredIssues.length === 1 ? 'issue' : 'issues'} shown
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {hasFilters && (
            <button
              type="button"
              className="btn btn--subtle btn--sm"
              style={{ minHeight: 38, padding: '4px 10px', fontSize: '0.78rem' }}
              onClick={clearFilters}
            >
              Reset
            </button>
          )}
          <label htmlFor="issue-sort" className="sr-only">
            Sort issues
          </label>
          <select
            id="issue-sort"
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="urgency">Highest Urgency</option>
            <option value="upvotes">Most Supported</option>
          </select>
        </div>
      </div>

      {/* Issue List */}
      <section className="issue-list" style={{ marginTop: 12 }} aria-label="Accessibility issues list">
        {filteredIssues.length > 0 ? (
          filteredIssues.map((issue) => (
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
              <Search size={26} aria-hidden="true" />
            </div>
            <h3>No matching issues found</h3>
            <p>Try a different keyword or reset the category and status filters.</p>
            <button type="button" className="btn btn--secondary btn--sm" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        )}
      </section>
    </SafeArea>
  );
}
