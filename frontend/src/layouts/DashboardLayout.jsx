import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calculator,
  TableProperties,
  History,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  Gem,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout() {
  const { user, settings, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/calculator', label: 'Purity Calculator', icon: Calculator },
    { to: '/reference-chart', label: 'Reference Chart', icon: TableProperties },
    { to: '/history', label: 'Calculation History', icon: History },
    { to: '/settings', label: 'Settings', icon: Settings },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-icon">
            <Gem size={20} />
          </div>
          <div>
            <div className="brand-title">{settings?.appName || 'Suvarn_Parikshak'}</div>
            <div className="brand-sub">Gold Purity Analyzer</div>
          </div>
          <button
            className="mobile-menu-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <div style={{ marginBottom: '0.75rem', padding: '0 0.5rem' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{user?.name}</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
              {user?.role} Account
            </div>
          </div>
          <button className="btn btn-secondary" style={{ width: '100%' }} onClick={handleLogout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu-btn"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Diesel Density:{' '}
            <strong style={{ color: settings?.dieselDensity ? 'var(--text)' : 'var(--error)' }}>
              {settings?.dieselDensity ? `${settings.dieselDensity} g/cm³` : 'Not Configured'}
            </strong>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="badge badge-gold">{user?.role?.toUpperCase()}</span>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
