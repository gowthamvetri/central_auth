import { FaCheck, FaTimes, FaClock, FaBan, FaExclamationTriangle } from 'react-icons/fa';

/**
 * StatusBadge - Visual status indicator component
 * 
 * Provides consistent, accessible status indicators across the dashboard.
 * Uses semantic colors and icons for quick status recognition.
 * 
 * Statuses:
 * - active: Green - application is operational
 * - inactive: Red - application is disabled
 * - pending: Yellow - awaiting activation
 * - revoked: Gray - credentials have been revoked
 * - expired: Orange - token or credential has expired
 */
export default function StatusBadge({ status = 'active', size = 'md' }) {
  const statusConfig = {
    active: {
      label: 'Active',
      color: 'bg-green-500/20 text-green-300 border-green-500/50',
      icon: <FaCheck />,
      description: 'Application is operational'
    },
    inactive: {
      label: 'Inactive',
      color: 'bg-red-500/20 text-red-300 border-red-500/50',
      icon: <FaTimes />,
      description: 'Application is disabled'
    },
    disabled: {
      label: 'Disabled',
      color: 'bg-red-500/20 text-red-300 border-red-500/50',
      icon: <FaTimes />,
      description: 'Application is disabled'
    },
    pending: {
      label: 'Pending',
      color: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50',
      icon: <FaClock />,
      description: 'Awaiting activation'
    },
    revoked: {
      label: 'Revoked',
      color: 'bg-gray-500/20 text-gray-300 border-gray-500/50',
      icon: <FaBan />,
      description: 'Credentials have been revoked'
    },
    expired: {
      label: 'Expired',
      color: 'bg-orange-500/20 text-orange-300 border-orange-500/50',
      icon: <FaExclamationTriangle />,
      description: 'Token or credential has expired'
    },
    valid: {
      label: 'Valid',
      color: 'bg-green-500/20 text-green-300 border-green-500/50',
      icon: <FaCheck />,
      description: 'Token is valid'
    },
    invalid: {
      label: 'Invalid',
      color: 'bg-red-500/20 text-red-300 border-red-500/50',
      icon: <FaTimes />,
      description: 'Token is invalid'
    }
  };

  const config = statusConfig[status.toLowerCase()] || statusConfig.active;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-2'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${config.color} ${sizeClasses[size]}`}
      title={config.description}
      role="status"
      aria-label={`Status: ${config.label}`}
    >
      <span className="text-base leading-none">{config.icon}</span>
      <span>{config.label}</span>
    </span>
  );
}

/**
 * RoleBadge - Badge for displaying user roles
 * Similar to StatusBadge but optimized for RBAC roles
 */
export function RoleBadge({ role = 'USER', size = 'sm' }) {
  const roleConfig = {
    ADMIN: {
      color: 'bg-[#1C82AD]/20 text-[#03C988] border-[#1C82AD]/50',
      icon: '👑'
    },
    USER: {
      color: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
      icon: '👤'
    },
    GUEST: {
      color: 'bg-gray-500/20 text-gray-300 border-gray-500/50',
      icon: '👥'
    },
    DEVELOPER: {
      color: 'bg-green-500/20 text-green-300 border-green-500/50',
      icon: '💻'
    }
  };

  const config = roleConfig[role.toUpperCase()] || roleConfig.USER;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-2'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${config.color} ${sizeClasses[size]}`}
      role="status"
      aria-label={`Role: ${role}`}
    >
      <span className="text-base leading-none">{config.icon}</span>
      <span>{role}</span>
    </span>
  );
}

/**
 * TypeBadge - Badge for application types (Web, Mobile, Backend)
 */
export function TypeBadge({ type = 'WEB', size = 'sm' }) {
  const typeConfig = {
    WEB: {
      color: 'bg-blue-500/20 text-blue-300 border-blue-500/50',
      icon: '🌐'
    },
    MOBILE: {
      color: 'bg-green-500/20 text-green-300 border-green-500/50',
      icon: '📱'
    },
    BACKEND: {
      color: 'bg-orange-500/20 text-orange-300 border-orange-500/50',
      icon: '⚙️'
    },
    API: {
      color: 'bg-[#1C82AD]/20 text-[#03C988] border-[#1C82AD]/50',
      icon: '🔌'
    }
  };

  const config = typeConfig[type.toUpperCase()] || typeConfig.WEB;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-2'
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border ${config.color} ${sizeClasses[size]}`}
      role="status"
      aria-label={`Type: ${type}`}
    >
      <span className="text-base leading-none">{config.icon}</span>
      <span>{type}</span>
    </span>
  );
}
