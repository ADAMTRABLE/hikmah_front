import { useState } from 'react'
import { Outlet, Navigate, useLocation } from 'react-router-dom'
import Header from '../components/AdminHeader'
import AdminSidebar from '../components/AdminSidebar'
import { useAuth } from '../context/AuthContext'

const AdminLayout = () => {
    const { user, isAuthenticated, isLoading } = useAuth();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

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
        <>
            <Header onMenuClick={() => setSidebarOpen((open) => !open)} />
            <div style={{ display: 'flex' }}>
                <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
                <main style={{ flex: 1, minWidth: 0, background: 'var(--paper)', minHeight: 'calc(100vh - var(--header-h, 76px))' }}>
                    <Outlet />
                </main>
            </div>
        </>
    )
}

export default AdminLayout