import { ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

export function GlassCard({ children, className = '', size = 'md', onClick }: GlassCardProps) {
  const sizeClasses = {
    sm: 'p-[var(--space-3)]',
    md: 'p-[var(--space-4)]',
    lg: 'p-[var(--space-6)]'
  };

  return (
    <div 
      className={`glass-card rounded-[var(--radius-md)] ${sizeClasses[size]} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}
