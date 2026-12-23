import React from 'react';
import {
  Accessibility,
  ArrowLeft,
  ClipboardCheck,
  FolderHeart,
  Home,
  Maximize2,
  Minimize2,
  PlusCircle,
  RotateCcw,
  X,
} from 'lucide-react';
import SafeArea from './SafeArea.jsx';

export default function AppShell({
  activeTab,
  onTabChange,
  showBack,
  headerTitle,
  headerSubtitle,
  onBack,
  myReportsCount,
  prefs,
  onUpdatePrefs,
  onResetDemo,
  a11yOpen,
  setA11yOpen,
  children,
}) {
  const fullWidth = Boolean(prefs.fullWidth);

  return (
    <div className={`stage ${fullWidth ? 'stage--full' : ''}`}>
      <div className="demo-toolbar" aria-label="Demo display controls">
        <span>Accessly · Interactive Demo</span>
        <button
          type="button"
          className="demo-pill-btn"
          onClick={() => onUpdatePrefs({ fullWidth: !fullWidth })}
        >
          {fullWidth ? <Minimize2 size={14} aria-hidden="true" /> : <Maximize2 size={14} aria-hidden="true" />}
          {fullWidth ? 'Phone Frame' : 'Expand View'}
        </button>
      </div>

      <div className="app-frame">
        <SafeArea as="header" edges={['top', 'left', 'right']} className="app-header">
          {showBack ? (
            <>
              <button
                type="button"
                className="header-back-btn"
                onClick={onBack}
                aria-label="Go back"
              >
                <ArrowLeft size={22} aria-hidden="true" />
              </button>
              <div className="header-title-wrap">
                <h2>{headerTitle}</h2>
                {headerSubtitle && <p>{headerSubtitle}</p>}
              </div>
            </>
          ) : (
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">
                <Accessibility size={24} color="#FFFFFF" />
              </div>
              <div className="brand-text">
                <h1>Accessly</h1>
                <p>Neighbourhood Feedback</p>
              </div>
            </div>
          )}

          <div className="header-actions">
            <button
              type="button"
              className="header-icon-btn"
              onClick={() => setA11yOpen(true)}
              aria-label="Accessibility display settings"
              title="Accessibility Settings"
            >
              <Accessibility size={18} aria-hidden="true" />
              <span>Aa</span>
            </button>
          </div>
        </SafeArea>

        <main className="app-main" id="main-content">
          {children}
        </main>

        <SafeArea as="nav" edges={['bottom', 'left', 'right']} className="bottom-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-item ${activeTab === 'home' ? 'nav-item--active' : ''}`}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            onClick={() => onTabChange('home')}
          >
            <Home size={22} aria-hidden="true" />
            <span>Home</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'activity' ? 'nav-item--active' : ''}`}
            aria-current={activeTab === 'activity' ? 'page' : undefined}
            onClick={() => onTabChange('activity')}
          >
            <ClipboardCheck size={22} aria-hidden="true" />
            <span>Activity</span>
          </button>

          <button
            type="button"
            className={`nav-item nav-item--primary ${activeTab === 'report' ? 'nav-item--active' : ''}`}
            aria-current={activeTab === 'report' ? 'page' : undefined}
            onClick={() => onTabChange('report')}
          >
            <PlusCircle size={22} aria-hidden="true" />
            <span>Report</span>
          </button>

          <button
            type="button"
            className={`nav-item ${activeTab === 'reports' ? 'nav-item--active' : ''}`}
            aria-current={activeTab === 'reports' ? 'page' : undefined}
            onClick={() => onTabChange('reports')}
          >
            <span className="nav-badge-wrap">
              <FolderHeart size={22} aria-hidden="true" />
              {myReportsCount > 0 && <span className="nav-dot">{myReportsCount}</span>}
            </span>
            <span>My Reports</span>
          </button>
        </SafeArea>
      </div>

      {a11yOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="a11y-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setA11yOpen(false);
          }}
        >
          <div className="modal-sheet">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
              <h2 id="a11y-modal-title" style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>
                Accessibility & Display
              </h2>
              <button
                type="button"
                className="btn btn--subtle btn--sm"
                onClick={() => setA11yOpen(false)}
                aria-label="Close accessibility settings"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="muted-text" style={{ margin: '6px 0 12px' }}>
              Adjust reading comfort and contrast anytime. Settings are saved on this device.
            </p>

            <div className="a11y-row">
              <strong>Text Size</strong>
              <div className="option-grid option-grid--3">
                {[
                  { id: 'normal', label: 'Normal' },
                  { id: 'large', label: 'Large' },
                  { id: 'xlarge', label: 'Extra' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`option-card ${prefs.fontSize === opt.id ? 'option-card--selected' : ''}`}
                    style={{ justifyContent: 'center', minHeight: 48 }}
                    onClick={() => onUpdatePrefs({ fontSize: opt.id })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="a11y-row">
              <strong>Contrast Mode</strong>
              <div className="option-grid">
                <button
                  type="button"
                  className={`option-card ${prefs.contrast === 'standard' ? 'option-card--selected' : ''}`}
                  style={{ justifyContent: 'center', minHeight: 48 }}
                  onClick={() => onUpdatePrefs({ contrast: 'standard' })}
                >
                  Standard Blue
                </button>
                <button
                  type="button"
                  className={`option-card ${prefs.contrast === 'high' ? 'option-card--selected' : ''}`}
                  style={{ justifyContent: 'center', minHeight: 48 }}
                  onClick={() => onUpdatePrefs({ contrast: 'high' })}
                >
                  High Contrast
                </button>
              </div>
            </div>

            <div className="a11y-row">
              <strong>Demo Data</strong>
              <p className="muted-text" style={{ margin: 0 }}>
                Restore the original sample neighbourhood issues and street audit results.
              </p>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => {
                  onResetDemo();
                  setA11yOpen(false);
                }}
              >
                <RotateCcw size={16} aria-hidden="true" />
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
