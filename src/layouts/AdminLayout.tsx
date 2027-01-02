import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom'
import Layout from '../portal/Layout'
import PageBanner from '../portal/PageBanner'
import { useAuth } from '../context/AuthContext'

const navItems = [['/admin', 'Control Center'], ['/admin/users', 'Users'], ['/admin/courses', 'Courses'], ['/admin/library', 'Library'], ['/admin/events', 'Events & Instructors'], ['/admin/email-requests', 'Email Requests'], ['/inkwell', 'Inkwell Review'], ['/admin/tafsir', 'Tafsir'], ['/admin/setup', 'Setup'], ['/admin/settings', 'Subscription']]

const AdminLayout = () => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();

    if (isLoading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: 'var(--deep)' }}>
                <i className="fas fa-spinner fa-spin" style={{ fontSize: '2rem' }}></i>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!user?.is_staff) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh', gap: '12px', color: 'var(--deep)', textAlign: 'center', padding: '0 20px' }}>
                <i className="fas fa-lock" style={{ fontSize: '2rem', color: '#c0392b' }}></i>
                <h2 style={{ margin: 0 }}>Admin access required</h2>
                <p style={{ margin: 0, color: 'var(--muted)' }}>Your account doesn't have permission to view the Control Center.</p>
                <a href="/" style={{ color: 'var(--deep)', fontWeight: 600 }}>Return to the site</a>
            </div>
        );
    }

    return (
        <Layout>
            <PageBanner eyebrow="Control Center" title="Administration" />
            <nav className="wrap chips adminnav">{navItems.map(([to, label]) => <NavLink key={to} to={to} end={to === '/admin'} className="chip">{label}</NavLink>)}</nav>
            <Outlet />
        </Layout>
    )
}

export default AdminLayout
