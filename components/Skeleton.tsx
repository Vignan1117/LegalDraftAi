import React from 'react';

interface SkeletonProps {
  className?: string;
  role?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({ className = '', role = 'presentation' }) => {
  return <div className={`animate-pulse bg-gray-200 rounded ${className}`} role={role} aria-hidden="true" />;
};

export default Skeleton;
