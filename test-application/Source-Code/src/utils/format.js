export function formatRelativeTime(isoString) {
  const date = new Date(isoString);
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatFullDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getAuditGrade(score) {
  if (score >= 80) {
    return {
      label: 'Very Accessible',
      tone: 'resolved',
      summary: 'Your street meets most accessibility standards. Keep monitoring for wear and tear.',
    };
  }
  if (score >= 55) {
    return {
      label: 'Moderately Accessible',
      tone: 'progress',
      summary: 'Several basics are in place, but a few key barriers should be reported for fixes.',
    };
  }
  return {
    label: 'Needs Urgent Attention',
    tone: 'critical',
    summary: 'Multiple barriers make travel unsafe or difficult. Submit reports so the ward can prioritize repairs.',
  };
}
