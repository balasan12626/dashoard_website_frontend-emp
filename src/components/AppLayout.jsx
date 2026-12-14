import { useState, useEffect } from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Layout, Menu, Button, Typography, Dropdown } from "antd";
import {
  FormOutlined, CustomerServiceOutlined, CarryOutOutlined,
  UserOutlined, LogoutOutlined, MenuOutlined, SunOutlined, MoonOutlined,
  CloseOutlined, DashboardOutlined, CheckSquareOutlined
} from "@ant-design/icons";
import BrandMark from "./BrandMark";
import NotificationBell from "./NotificationBell";

const { Sider, Content } = Layout;
const { Text } = Typography;

export default function AppLayout() {
  const { profile, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { isDark, toggleTheme } = useTheme();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    await logout();
    window.location.href = "/login";
  };

  // Highlight the closest parent section for pages that are not in the menu
  // (e.g. /tickets/new -> Support Tickets, /change-password -> Profile).
  const sectionFor = (pathname) => {
    if (pathname === '/change-password' || pathname.startsWith('/profile')) return '/profile';
    const roots = ['/my-dashboard', '/my-tasks', '/tickets', '/my-forms', '/travel-requests'];
    return roots.find(r => pathname === r || pathname.startsWith(r + '/')) || '/my-dashboard';
  };

  const menuItems = [
    { key: '/my-dashboard', icon: <DashboardOutlined />, label: <Link to="/my-dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>My Dashboard</Link> },
    { key: '/my-tasks', icon: <CheckSquareOutlined />, label: <Link to="/my-tasks" style={{ color: 'inherit', textDecoration: 'none' }}>My Tasks</Link> },
    { key: '/tickets', icon: <CustomerServiceOutlined />, label: <Link to="/tickets" style={{ color: 'inherit', textDecoration: 'none' }}>Support Tickets</Link> },
    { key: '/my-forms', icon: <FormOutlined />, label: <Link to="/my-forms" style={{ color: 'inherit', textDecoration: 'none' }}>My Forms</Link> },
    { key: '/travel-requests', icon: <CarryOutOutlined />, label: <Link to="/travel-requests" style={{ color: 'inherit', textDecoration: 'none' }}>Travel Requests</Link> },
    { key: '/profile', icon: <UserOutlined />, label: <Link to="/profile" style={{ color: 'inherit', textDecoration: 'none' }}>Profile</Link> },
  ];

  const userMenuItems = [
    {
      key: 'user-info',
      disabled: true,
      label: (
        <div style={{ lineHeight: 1.35, padding: '2px 0' }}>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 13 }}>{profile?.name || 'User'}</div>
          {profile?.email ? <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{profile.email}</div> : null}
        </div>
      ),
    },
    { type: 'divider' },
    { key: 'profile', icon: <UserOutlined />, label: 'Profile', onClick: () => navigate('/profile') },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Sign Out', danger: true, onClick: handleLogout },
  ];

  const selectedKey = sectionFor(location.pathname);
  const isSiderCollapsed = collapsed && !mobileOpen;

  return (
    <Layout style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 199, backdropFilter: 'blur(4px)' }}
        />
      )}
      <Sider
        width={280}
        collapsedWidth={0}
        breakpoint="lg"
        onBreakpoint={broken => {
          setCollapsed(broken);
          if (!broken) setMobileOpen(false);
        }}
        collapsed={isSiderCollapsed}
        trigger={null}
        className={`emp-sider${mobileOpen ? ' is-mobile-open' : ''}`}
        style={{
          background: 'var(--bg-sidebar)',
          borderRight: isSiderCollapsed ? 'none' : '1px solid var(--border-color)',
          height: '100vh',
          position: mobileOpen ? 'fixed' : 'sticky',
          top: 0,
          left: 0,
          overflow: 'auto',
          ...(mobileOpen ? { zIndex: 200, maxWidth: '85vw' } : {}),
        }}
      >
        <div style={{ padding: '1.5rem 1.25rem', display: 'flex', flexDirection: 'column', height: '100%', position: 'relative' }}>
          {mobileOpen && (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              title="Close menu"
              style={{
                position: 'absolute', top: 8, right: 8, zIndex: 10,
                width: 44, height: 44, minWidth: 44, minHeight: 44, borderRadius: 10,
                background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                color: 'var(--text-primary)', cursor: 'pointer',
                fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 700,
              }}
            ><CloseOutlined /></button>
          )}
          <Link to="/my-dashboard" aria-label="Go to my dashboard" style={{ display: 'block', padding: '4px 8px', marginBottom: 20, textDecoration: 'none' }}>
            <BrandMark />
          </Link>

          <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, color: 'var(--text-secondary)', margin: '0 0 10px', paddingLeft: 8 }}>Employee Portal</div>
          <Menu
            mode="inline"
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={() => { if (collapsed) setMobileOpen(false); }}
            style={{ background: 'transparent', borderInlineEnd: 'none' }}
          />

          <div style={{ marginTop: 'auto', paddingTop: 16 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'var(--bg-card)', padding: '10px 12px',
              borderRadius: 10, border: '1px solid var(--border-color)',
              marginBottom: 12
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: '50%',
                background: 'var(--tone-info-bg)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 800, color: 'var(--tone-info)', flexShrink: 0
              }}>
                {(profile?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <Text style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-primary)', display: 'block' }} ellipsis>
                  {profile?.name || 'User'}
                </Text>
                <Text style={{ fontSize: 11.5, color: 'var(--text-secondary)', display: 'block' }} ellipsis>
                  {profile?.email || ''}
                </Text>
              </div>
            </div>
            <Button
              block
              icon={isDark ? <SunOutlined /> : <MoonOutlined />}
              onClick={toggleTheme}
              style={{ marginBottom: 8, color: 'var(--text-primary)', borderColor: 'var(--border-field)' }}
            >
              {isDark ? 'Light Mode' : 'Dark Mode'}
            </Button>
            <Button block danger icon={<LogoutOutlined />} onClick={handleLogout}>Sign Out</Button>
          </div>
        </div>
      </Sider>
      <Layout style={{ background: 'var(--bg-page)', minWidth: 0 }}>
        {collapsed && (
          <header className="emp-mobile-header">
            <div className="emp-mobile-header-left">
              <button
                type="button"
                className="emp-mobile-icon-btn"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
              >
                <MenuOutlined />
              </button>
              <Link to="/my-dashboard" aria-label="Go to my dashboard" className="emp-mobile-brand">
                <BrandMark size="sm" showTagline={false} />
              </Link>
            </div>
            <div className="emp-mobile-header-right">
              <button
                type="button"
                className="emp-mobile-icon-btn"
                onClick={toggleTheme}
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? <SunOutlined /> : <MoonOutlined />}
                <span className="emp-sr-only">{isDark ? 'Light Mode' : 'Dark Mode'}</span>
              </button>
              <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
                <button
                  type="button"
                  className="emp-mobile-user-btn"
                  aria-label="User menu"
                  title={profile?.name || 'User menu'}
                >
                  <span className="emp-mobile-avatar" aria-hidden="true">
                    {(profile?.name || 'U').charAt(0).toUpperCase()}
                  </span>
                </button>
              </Dropdown>
            </div>
          </header>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: '12px 24px 0' }}>
          <NotificationBell />
        </div>
        <Content className="emp-content" style={{ minHeight: '100vh', minWidth: 0 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
