import type { ReactNode } from 'react';

type BadgeVariant = 'success' | 'error' | 'warning' | 'info';

interface BadgeProps {
  variant: BadgeVariant;
  children: string;
  /** Pass an SVG icon component, or omit for default Unicode icon */
  icon?: ReactNode | boolean;
}

const variantClass: Record<BadgeVariant, string> = {
  success: 'badge-success',
  error: 'badge-error',
  warning: 'badge-warning',
  info: 'badge-info',
};

const icons: Record<BadgeVariant, string> = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

export function Badge({ variant, children, icon = true }: BadgeProps) {
  return (
    <span className={`badge ${variantClass[variant]}`}>
      {icon && (
        <span className="badge-icon">
          {/* If icon is a ReactNode (SVG component), render it; otherwise fallback to Unicode */}
          {typeof icon === 'object' ? icon : icons[variant]}
        </span>
      )}
      {children}
    </span>
  );
}
