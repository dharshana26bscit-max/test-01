import React, { useEffect, useRef, useState } from 'react';
import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core';
import AppShell from './components/AppShell.jsx';
import Toast from './components/Toast.jsx';
import HomeScreen from './screens/HomeScreen.jsx';
import ReportScreen from './screens/ReportScreen.jsx';
import DetailsScreen from './screens/DetailsScreen.jsx';
import MyReportsScreen from './screens/MyReportsScreen.jsx';
import ActivityScreen from './screens/ActivityScreen.jsx';
import { INITIAL_ISSUES, INITIAL_STREET_AUDITS } from './data/seedData.js';
import { clearAppStorage, loadJSON, saveJSON } from './utils/storage.js';

const DEFAULT_PREFS = {
  fontSize: 'normal',
  contrast: 'standard',
  fullWidth: false,
};

export default function App() {
  const [issues, setIssues] = useState(() => loadJSON('issues', INITIAL_ISSUES));
  const [audits, setAudits] = useState(() => loadJSON('audits', INITIAL_STREET_AUDITS));
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULT_PREFS, ...loadJSON('prefs', {}) }));

  const [tab, setTab] = useState('home'); // 'home' | 'activity' | 'report' | 'reports'
  const [selectedIssueId, setSelectedIssueId] = useState(null);
  const [previousTab, setPreviousTab] = useState('home');
  const [reportDraft, setReportDraft] = useState(null);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    SystemBars.setStyle({ bar: SystemBarType.StatusBar, style: SystemBarsStyle.Dark }).catch(() => {});
    SystemBars.setStyle({ bar: SystemBarType.NavigationBar, style: SystemBarsStyle.Light }).catch(() => {});
  }, []);

  useEffect(() => {
    saveJSON('issues', issues);
  }, [issues]);

  useEffect(() => {
    saveJSON('audits', audits);
  }, [audits]);

  useEffect(() => {
    saveJSON('prefs', prefs);
    document.documentElement.dataset.fontSize = prefs.fontSize;
    document.documentElement.dataset.contrast = prefs.contrast;
  }, [prefs]);

  const scrollTop = () => {
    const main = document.getElementById('main-content');
    if (main) main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (message, tone = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  };

  const handleTabChange = (nextTab) => {
    setSelectedIssueId(null);
    setTab(nextTab);
    scrollTop();
  };

  const handleOpenIssue = (id) => {
    setPreviousTab(tab);
    setSelectedIssueId(id);
    scrollTop();
  };

  const handleBack = () => {
    setSelectedIssueId(null);
    setTab(previousTab || 'home');
    scrollTop();
  };

  const handleUpvote = (id) => {
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextVoted = !item.upvotedByMe;
        return {
          ...item,
          upvotedByMe: nextVoted,
          upvotes: Math.max(0, item.upvotes + (nextVoted ? 1 : -1)),
        };
      })
    );
  };

  const handleToggleSave = (id) => {
    let wasSaved = false;
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        wasSaved = item.saved;
        return { ...item, saved: !item.saved };
      })
    );
    showToast(wasSaved ? 'Removed from Saved' : 'Saved to My Reports', 'info');
  };

  const handleSubmitIssue = (data) => {
    const nowIso = new Date().toISOString();
    const newIssue = {
      id: `iss-${Date.now()}`,
      ...data,
      status: 'Pending',
      reportedBy: 'You',
      isMine: true,
      createdAt: nowIso,
      updatedAt: nowIso,
      upvotes: 1,
      upvotedByMe: true,
      saved: true,
      comments: [
        {
          id: `c-${Date.now()}`,
          author: 'Accessly Intake',
          role: 'official',
          type: 'status',
          text: 'Report logged successfully and assigned Pending status. Neighbours can now view and support this issue.',
          createdAt: nowIso,
        },
      ],
    };

    setIssues((prev) => [newIssue, ...prev]);
    setPreviousTab('reports');
    setSelectedIssueId(newIssue.id);
    showToast('Report submitted successfully!', 'success');
    scrollTop();
  };

  const handleUpdateStatus = (id, nextStatus) => {
    const nowIso = new Date().toISOString();
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: nextStatus,
          updatedAt: nowIso,
          comments: [
            ...item.comments,
            {
              id: `c-${Date.now()}`,
              author: 'Accessly Ward Team',
              role: 'official',
              type: 'status',
              text: `Status updated to ${nextStatus}. Progress is now visible to the neighbourhood.`,
              createdAt: nowIso,
            },
          ],
        };
      })
    );
    showToast(`Status updated to ${nextStatus}`, 'success');
  };

  const handleAddComment = (id, author, text) => {
    const nowIso = new Date().toISOString();
    setIssues((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          updatedAt: nowIso,
          comments: [
            ...item.comments,
            {
              id: `c-${Date.now()}`,
              author,
              role: 'neighbour',
              type: 'comment',
              text,
              createdAt: nowIso,
            },
          ],
        };
      })
    );
    showToast('Comment posted', 'success');
  };

  const handleDeleteIssue = (id) => {
    setIssues((prev) => prev.filter((item) => item.id !== id));
    setSelectedIssueId(null);
    setTab('reports');
    showToast('Report deleted', 'info');
    scrollTop();
  };

  const handleSaveAudit = (audit) => {
    setAudits((prev) => [audit, ...prev]);
    showToast(`Street check saved (${audit.score}%)`, 'success');
    scrollTop();
  };

  const handlePrefillReport = (draft) => {
    setReportDraft(draft);
    setSelectedIssueId(null);
    setTab('report');
    showToast('Pre-filled report from street check', 'info');
    scrollTop();
  };

  const handleResetDemo = () => {
    clearAppStorage();
    setIssues(INITIAL_ISSUES);
    setAudits(INITIAL_STREET_AUDITS);
    setPrefs(DEFAULT_PREFS);
    setSelectedIssueId(null);
    setReportDraft(null);
    setTab('home');
    showToast('Demo data restored', 'success');
    scrollTop();
  };

  const selectedIssue = selectedIssueId ? issues.find((i) => i.id === selectedIssueId) : null;
  const myReportsCount = issues.filter((i) => i.isMine).length;

  let headerTitle = 'Accessly';
  let headerSubtitle = '';
  if (selectedIssue) {
    headerTitle = 'Issue Details';
    headerSubtitle = `${selectedIssue.category} · ${selectedIssue.status}`;
  } else if (tab === 'report') {
    headerTitle = 'Report Issue';
    headerSubtitle = 'Add accessibility feedback';
  } else if (tab === 'reports') {
    headerTitle = 'My Reports & Saved';
    headerSubtitle = 'Track your progress';
  } else if (tab === 'activity') {
    headerTitle = 'Street Accessibility Check';
    headerSubtitle = 'Community audit activity';
  }

  return (
    <AppShell
      activeTab={selectedIssue ? previousTab : tab}
      onTabChange={handleTabChange}
      showBack={Boolean(selectedIssue)}
      headerTitle={headerTitle}
      headerSubtitle={headerSubtitle}
      onBack={handleBack}
      myReportsCount={myReportsCount}
      prefs={prefs}
      onUpdatePrefs={(patch) => setPrefs((p) => ({ ...p, ...patch }))}
      onResetDemo={handleResetDemo}
      a11yOpen={a11yOpen}
      setA11yOpen={setA11yOpen}
    >
      {selectedIssue ? (
        <DetailsScreen
          issue={selectedIssue}
          onUpvote={handleUpvote}
          onToggleSave={handleToggleSave}
          onUpdateStatus={handleUpdateStatus}
          onAddComment={handleAddComment}
          onDeleteIssue={handleDeleteIssue}
        />
      ) : tab === 'home' ? (
        <HomeScreen
          issues={issues}
          onOpenIssue={handleOpenIssue}
          onUpvote={handleUpvote}
          onToggleSave={handleToggleSave}
          onGoReport={() => handleTabChange('report')}
          onGoActivity={() => handleTabChange('activity')}
        />
      ) : tab === 'report' ? (
        <ReportScreen
          draft={reportDraft}
          onClearDraft={() => setReportDraft(null)}
          onSubmitIssue={handleSubmitIssue}
        />
      ) : tab === 'reports' ? (
        <MyReportsScreen
          issues={issues}
          audits={audits}
          onOpenIssue={handleOpenIssue}
          onUpvote={handleUpvote}
          onToggleSave={handleToggleSave}
          onGoReport={() => handleTabChange('report')}
          onGoHome={() => handleTabChange('home')}
          onGoActivity={() => handleTabChange('activity')}
        />
      ) : (
        <ActivityScreen
          audits={audits}
          onSaveAudit={handleSaveAudit}
          onPrefillReport={handlePrefillReport}
        />
      )}

      <Toast toast={toast} />
    </AppShell>
  );
}
