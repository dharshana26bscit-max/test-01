import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  History,
  MinusCircle,
  PlusCircle,
  RotateCcw,
} from 'lucide-react';
import { LANDMARK_PRESETS, STREET_CHECKLIST } from '../data/constants.js';
import { formatRelativeTime, getAuditGrade } from '../utils/format.js';

export default function ActivityScreen({ audits, onSaveAudit, onPrefillReport }) {
  const [streetName, setStreetName] = useState('');
  const [notes, setNotes] = useState('');
  const [answers, setAnswers] = useState({});
  const [streetError, setStreetError] = useState('');
  const [selectedResult, setSelectedResult] = useState(null);
  const [mode, setMode] = useState('checklist'); // 'checklist' | 'result'

  const answeredCount = useMemo(
    () => STREET_CHECKLIST.filter((item) => Boolean(answers[item.id])).length,
    [answers]
  );

  const progressPct = Math.round((answeredCount / STREET_CHECKLIST.length) * 100);
  const allAnswered = answeredCount === STREET_CHECKLIST.length;

  const handleSetAnswer = (id, val) => {
    setAnswers((prev) => ({ ...prev, [id]: val }));
  };

  const handleSubmitAudit = (e) => {
    e.preventDefault();
    if (streetName.trim().length < 3) {
      setStreetError('Please enter the street or neighbourhood block name.');
      return;
    }
    if (!allAnswered) return;

    const passed = STREET_CHECKLIST.filter((i) => answers[i.id] === 'pass').length;
    const needsFix = STREET_CHECKLIST.filter((i) => answers[i.id] === 'issue').length;
    const na = STREET_CHECKLIST.filter((i) => answers[i.id] === 'na').length;
    const applicable = passed + needsFix;
    const score = applicable > 0 ? Math.round((passed / applicable) * 100) : 100;

    const audit = {
      id: `aud-${Date.now()}`,
      streetName: streetName.trim(),
      completedAt: new Date().toISOString(),
      score,
      passed,
      needsFix,
      na,
      notes: notes.trim(),
      answers: { ...answers },
    };

    onSaveAudit(audit);
    setSelectedResult(audit);
    setMode('result');
    setStreetError('');
  };

  const startNewCheck = () => {
    setStreetName('');
    setNotes('');
    setAnswers({});
    setStreetError('');
    setSelectedResult(null);
    setMode('checklist');
  };

  const renderResultView = (audit) => {
    const grade = getAuditGrade(audit.score);
    const failedItems = STREET_CHECKLIST.filter((item) => audit.answers[item.id] === 'issue');

    return (
      <div className="form-stack">
        <section className="hero-card" aria-label="Street accessibility score result">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div className="score-ring" style={{ '--score': audit.score }} aria-label={`Score ${audit.score} percent`}>
              <div className="score-ring-inner">
                <span className="score-ring-val">{audit.score}%</span>
                <span className="score-ring-unit">Score</span>
              </div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span
                className={`badge ${
                  grade.tone === 'resolved'
                    ? 'badge--resolved'
                    : grade.tone === 'progress'
                    ? 'badge--progress'
                    : 'badge--urg-critical'
                }`}
              >
                {grade.label}
              </span>
              <h2 style={{ margin: '6px 0 2px', fontSize: '1.08rem', color: 'var(--blue-900)' }}>
                {audit.streetName}
              </h2>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                Checked {formatRelativeTime(audit.completedAt)}
              </p>
            </div>
          </div>

          <p style={{ margin: '12px 0 0', fontSize: '0.86rem', color: 'var(--text-primary)' }}>
            {grade.summary}
          </p>

          <div className="stats-row">
            <div className="stat-tile">
              <span className="stat-num stat-num--resolved">{audit.passed}</span>
              <span className="stat-label">Good</span>
            </div>
            <div className="stat-tile">
              <span className="stat-num stat-num--pending">{audit.needsFix}</span>
              <span className="stat-label">Needs Fix</span>
            </div>
            <div className="stat-tile">
              <span className="stat-num">{audit.na}</span>
              <span className="stat-label">N/A</span>
            </div>
          </div>

          {audit.notes && (
            <p
              className="card"
              style={{ margin: '12px 0 0', padding: 10, fontSize: '0.84rem', color: 'var(--text-primary)' }}
            >
              <strong>Notes:</strong> {audit.notes}
            </p>
          )}
        </section>

        {/* Actionable Recommendations */}
        <section aria-label="Recommended follow-up actions">
          <div className="section-heading" style={{ marginTop: 4 }}>
            <h3>
              {failedItems.length > 0
                ? `Issues Found (${failedItems.length}) — Report Directly`
                : 'No Barriers Flagged'}
            </h3>
          </div>

          {failedItems.length > 0 ? (
            <div className="form-stack" style={{ gap: 10 }}>
              {failedItems.map((item) => (
                <article key={item.id} className="card" style={{ padding: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="check-group-tag">{item.category}</span>
                    <span className="badge badge--urg-high">
                      <AlertTriangle size={12} aria-hidden="true" />
                      Needs Fix
                    </span>
                  </div>
                  <p style={{ margin: '6px 0 4px', fontWeight: 700, fontSize: '0.92rem' }}>{item.question}</p>
                  <p className="muted-text" style={{ margin: 0, fontSize: '0.82rem' }}>
                    {item.recommendation}
                  </p>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm btn--block"
                    style={{ marginTop: 10 }}
                    onClick={() =>
                      onPrefillReport({
                        title: item.reportTitle,
                        description: `Identified during street accessibility check on ${audit.streetName}. ${item.recommendation}`,
                        location: audit.streetName,
                        category: item.category,
                        urgency: 'High',
                      })
                    }
                  >
                    <PlusCircle size={16} aria-hidden="true" />
                    Report This Problem
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="card empty-state">
              <div className="empty-icon">
                <CheckCircle2 size={28} aria-hidden="true" />
              </div>
              <h3>Great accessibility on this street!</h3>
              <p>All applicable checks passed. Share this check or audit another street nearby.</p>
            </div>
          )}
        </section>

        <button type="button" className="btn btn--primary btn--block" onClick={startNewCheck}>
          <RotateCcw size={18} aria-hidden="true" />
          Check Another Street
        </button>
      </div>
    );
  };

  return (
    <div className="form-stack">
      {mode === 'result' && selectedResult ? (
        renderResultView(selectedResult)
      ) : (
        <form onSubmit={handleSubmitAudit} className="form-stack" noValidate>
          <section className="hero-card" aria-label="Street accessibility check introduction">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: 'var(--blue-700)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <ClipboardCheck size={24} aria-hidden="true" />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.06rem', color: 'var(--blue-900)' }}>
                  Check Accessibility of Your Street
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Complete 8 quick checks to score your street and flag barriers.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '0.82rem', fontWeight: 700 }}>
              <span>Progress</span>
              <span style={{ color: 'var(--blue-800)' }}>
                {answeredCount} of {STREET_CHECKLIST.length} done ({progressPct}%)
              </span>
            </div>
            <div className="progress-track" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </section>

          <div className="field">
            <label htmlFor="audit-street" className="field-label">
              <span>Street or Area Name</span>
              <span className="field-req">Required</span>
            </label>
            <input
              id="audit-street"
              type="text"
              className="field-input"
              placeholder="e.g., Oak Street (East Block)"
              value={streetName}
              onChange={(e) => {
                setStreetName(e.target.value);
                if (streetError) setStreetError('');
              }}
              aria-invalid={Boolean(streetError)}
            />
            {streetError && (
              <p className="field-error" role="alert">
                {streetError}
              </p>
            )}
            <div className="chip-scroll">
              {LANDMARK_PRESETS.slice(0, 4).map((spot) => (
                <button
                  key={spot}
                  type="button"
                  className={`chip ${streetName === spot ? 'chip--active' : ''}`}
                  style={{ minHeight: 38, fontSize: '0.78rem', padding: '5px 11px' }}
                  onClick={() => {
                    setStreetName(spot);
                    setStreetError('');
                  }}
                >
                  {spot}
                </button>
              ))}
            </div>
          </div>

          <div className="form-stack" style={{ gap: 10 }}>
            {STREET_CHECKLIST.map((item, idx) => {
              const current = answers[item.id];
              return (
                <article key={item.id} className="card check-card">
                  <div>
                    <span className="check-group-tag">
                      {idx + 1}. {item.group}
                    </span>
                    <h3 className="check-question">{item.question}</h3>
                    <p className="check-tip">{item.tip}</p>
                  </div>
                  <div className="rating-row" role="group" aria-label={`Rate: ${item.question}`}>
                    <button
                      type="button"
                      className={`rate-btn ${current === 'pass' ? 'rate-btn--pass' : ''}`}
                      aria-pressed={current === 'pass'}
                      onClick={() => handleSetAnswer(item.id, 'pass')}
                    >
                      <CheckCircle2 size={16} aria-hidden="true" />
                      Good
                    </button>
                    <button
                      type="button"
                      className={`rate-btn ${current === 'issue' ? 'rate-btn--issue' : ''}`}
                      aria-pressed={current === 'issue'}
                      onClick={() => handleSetAnswer(item.id, 'issue')}
                    >
                      <AlertTriangle size={16} aria-hidden="true" />
                      Issue
                    </button>
                    <button
                      type="button"
                      className={`rate-btn ${current === 'na' ? 'rate-btn--na' : ''}`}
                      aria-pressed={current === 'na'}
                      onClick={() => handleSetAnswer(item.id, 'na')}
                    >
                      <MinusCircle size={16} aria-hidden="true" />
                      N/A
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="field">
            <label htmlFor="audit-notes" className="field-label">
              <span>Extra Observations</span>
              <span className="muted-text" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Optional</span>
            </label>
            <textarea
              id="audit-notes"
              className="field-textarea"
              style={{ minHeight: 86 }}
              placeholder="Add any helpful details about traffic, peak hours, or urgent spots..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--block"
            disabled={!allAnswered}
            title={allAnswered ? 'View your street accessibility score' : 'Complete all 8 checks first'}
          >
            <ClipboardCheck size={19} aria-hidden="true" />
            {allAnswered
              ? 'Calculate Street Score & View Results'
              : `Complete ${STREET_CHECKLIST.length - answeredCount} more check${
                  STREET_CHECKLIST.length - answeredCount === 1 ? '' : 's'
                }`}
          </button>
        </form>
      )}

      {/* Past Audits History */}
      {audits.length > 0 && (
        <section aria-label="Previous street accessibility checks">
          <div className="section-heading" style={{ marginTop: 10 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <History size={17} aria-hidden="true" style={{ color: 'var(--blue-700)' }} />
              Past Street Checks ({audits.length})
            </h3>
          </div>
          <div className="form-stack" style={{ gap: 8 }}>
            {audits.map((audit) => {
              const grade = getAuditGrade(audit.score);
              return (
                <button
                  key={audit.id}
                  type="button"
                  className="card"
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                  onClick={() => {
                    setSelectedResult(audit);
                    setMode('result');
                    const main = document.getElementById('main-content');
                    if (main) main.scrollTop = 0;
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ display: 'block', fontSize: '0.94rem' }}>{audit.streetName}</strong>
                    <span className="muted-text" style={{ fontSize: '0.78rem' }}>
                      {audit.passed} good · {audit.needsFix} needs fix · {formatRelativeTime(audit.completedAt)}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--blue-800)' }}>
                      {audit.score}%
                    </strong>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                      {grade.label.split(' ')[0]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
