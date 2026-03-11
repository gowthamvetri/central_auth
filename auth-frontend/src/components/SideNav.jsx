import { NavLink } from 'react-router-dom';
import { useReveal } from '../hooks/useReveal';
import { FaCompass, FaChartBar, FaBook, FaFlask, FaEdit, FaKey, FaLightbulb, FaExchangeAlt } from 'react-icons/fa';
import { HiArrowRight } from 'react-icons/hi';

/**
 * SideNav - Side navigation for dashboard pages
 * 
 * Provides contextual navigation within authenticated areas.
 * Sticky positioning for persistent access.
 * Active state highlighting for current route.
 * 
 * Use this in dashboard layouts for multi-section pages or
 * when users need quick navigation between related views.
 */
export default function SideNav({ items = [] }) {
  const navRef = useReveal({ direction: 'left', duration: 0.4, delay: 0.2 });

  // Default navigation items if none provided
  const defaultItems = [
    {
      path: '/dashboard',
      label: 'Overview',
      icon: <FaChartBar />,
      description: 'Application overview'
    },
    {
      path: '/integration-guide',
      label: 'Integration',
      icon: <FaBook />,
      description: 'API documentation'
    },
    {
      path: '/token-playground',
      label: 'Token Tools',
      icon: <FaFlask />,
      description: 'Validate JWT tokens'
    }
  ];

  const navItems = items.length > 0 ? items : defaultItems;

  return (
    <aside
      ref={navRef}
      className="w-64 bg-[#00337C]/50 border border-[#1C82AD]/20 rounded-2xl p-6 sticky top-24 h-fit"
    >
      <nav className="space-y-2">
        <h3 className="text-sm font-semibold text-[#03C988] uppercase tracking-wide mb-4 flex items-center gap-2">
          <FaCompass />
          Navigation
        </h3>
        
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all group ${
                isActive
                  ? 'bg-[#1C82AD] text-white shadow-lg shadow-[#1C82AD]/30'
                  : 'text-[#03C988] hover:bg-[#1C82AD]/20 hover:text-white'
              }`
            }
            title={item.description}
          >
            <span className="text-xl">{item.icon}</span>
            <div className="flex-1">
              <div className="font-semibold">{item.label}</div>
              {item.description && (
                <div className="text-xs opacity-70 group-hover:opacity-100 transition-opacity">
                  {item.description}
                </div>
              )}
            </div>
          </NavLink>
        ))}
      </nav>

      {/* Quick Actions Section */}
      <div className="mt-8 pt-6 border-t border-[#1C82AD]/20">
        <h4 className="text-xs font-semibold text-[#03C988] uppercase tracking-wide mb-3">
          Quick Actions
        </h4>
        <div className="space-y-2">
          <button className="w-full text-left px-4 py-2 rounded-lg text-sm text-[#03C988] hover:bg-[#1C82AD]/20 hover:text-white transition-all flex items-center gap-2">
            <FaEdit />
            Register New App
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg text-sm text-[#03C988] hover:bg-[#1C82AD]/20 hover:text-white transition-all flex items-center gap-2">
            <FaExchangeAlt />
            Rotate Secret
          </button>
          <button className="w-full text-left px-4 py-2 rounded-lg text-sm text-[#03C988] hover:bg-[#1C82AD]/20 hover:text-white transition-all flex items-center gap-2">
            <FaChartBar />
            View Metrics
          </button>
        </div>
      </div>

      {/* Support Section */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
        <div className="flex items-start gap-3">
          <FaLightbulb className="text-2xl text-yellow-400" />
          <div>
            <h5 className="text-sm font-semibold text-blue-300 mb-1">Need Help?</h5>
            <p className="text-xs text-blue-200 mb-2">
              Check our integration guide for detailed API documentation.
            </p>
            <NavLink
              to="/integration-guide"
              className="text-xs text-blue-400 hover:text-blue-300 underline flex items-center gap-1"
            >
              View Guide <HiArrowRight />
            </NavLink>
          </div>
        </div>
      </div>
    </aside>
  );
}

/**
 * CompactSideNav - Minimal sidebar variant for smaller screens
 * Icons only with tooltips
 */
export function CompactSideNav({ items = [] }) {
  const navRef = useReveal({ direction: 'left', duration: 0.4, delay: 0.2 });

  const defaultItems = [
    { path: '/dashboard', icon: <FaChartBar />, label: 'Dashboard' },
    { path: '/integration-guide', icon: <FaBook />, label: 'Docs' },
    { path: '/token-playground', icon: <FaFlask />, label: 'Tools' }
  ];

  const navItems = items.length > 0 ? items : defaultItems;

  return (
    <aside
      ref={navRef}
      className="w-16 bg-[#00337C]/50 border border-[#1C82AD]/20 rounded-2xl p-3 sticky top-24 h-fit"
    >
      <nav className="space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center justify-center w-10 h-10 rounded-lg transition-all ${
                isActive
                  ? 'bg-[#1C82AD] shadow-lg shadow-[#1C82AD]/30'
                  : 'hover:bg-[#1C82AD]/20'
              }`
            }
            title={item.label}
          >
            <span className="text-xl">{item.icon}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
