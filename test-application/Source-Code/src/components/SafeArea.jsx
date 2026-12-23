import React from 'react';

/**
 * SafeArea wrapper that applies device safe-area insets (status bar, notch,
 * display cutout, and gesture/navigation bar). Uses CSS variables injected by
 * Capacitor SystemBars when available, falling back to env(safe-area-inset-*).
 */
export default function SafeArea({
  children,
  edges = ['top', 'right', 'bottom', 'left'],
  className = '',
  style,
  as: Component = 'div',
  ...rest
}) {
  const edgeClasses = edges.map((edge) => `safe-area--${edge}`).join(' ');
  const classes = ['safe-area', edgeClasses, className].filter(Boolean).join(' ');

  return (
    <Component className={classes} style={style} {...rest}>
      {children}
    </Component>
  );
}
