import React from 'react';
import {
  Accessibility,
  AlertTriangle,
  Bus,
  CheckCircle2,
  Clock,
  Footprints,
  Route,
  Wrench,
} from 'lucide-react';

export function CategoryIcon({ category, size = 16 }) {
  switch (category) {
    case 'Ramp':
      return <Accessibility size={size} aria-hidden="true" />;
    case 'Road':
      return <Route size={size} aria-hidden="true" />;
    case 'Footpath':
      return <Footprints size={size} aria-hidden="true" />;
    case 'Public Toilet':
      return <Accessibility size={size} aria-hidden="true" />;
    case 'Transport':
      return <Bus size={size} aria-hidden="true" />;
    default:
      return <Accessibility size={size} aria-hidden="true" />;
  }
}

export function StatusBadge({ status }) {
  if (status === 'Resolved') {
    return (
      <span className="badge badge--resolved">
        <CheckCircle2 size={14} aria-hidden="true" />
        Resolved
      </span>
    );
  }
  if (status === 'In Progress') {
    return (
      <span className="badge badge--progress">
        <Wrench size={14} aria-hidden="true" />
        In Progress
      </span>
    );
  }
  return (
    <span className="badge badge--pending">
      <Clock size={14} aria-hidden="true" />
      Pending
    </span>
  );
}

export function CategoryBadge({ category }) {
  return (
    <span className="badge badge--category">
      <CategoryIcon category={category} size={14} />
      {category}
    </span>
  );
}

export function UrgencyBadge({ urgency }) {
  const key = (urgency || 'Low').toLowerCase();
  return (
    <span className={`badge badge--urg-${key}`}>
      {(key === 'high' || key === 'critical') && <AlertTriangle size={13} aria-hidden="true" />}
      {urgency} Urgency
    </span>
  );
}
