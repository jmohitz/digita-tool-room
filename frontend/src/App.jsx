import React, { useState } from 'react';
import Dashboard from './pages/Dashboard';
import ToolDetail from './pages/ToolDetail';
import './App.css';

function App() {
    const [currentView, setCurrentView] = useState('dashboard');
    const [selectedToolId, setSelectedToolId] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(true); // Mock auth

    // Simple hash-based routing
    React.useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash;
            if (hash.startsWith('#/tool/')) {
                const toolId = hash.replace('#/tool/', '');
                setSelectedToolId(toolId);
                setCurrentView('detail');
            } else {
                setCurrentView('dashboard');
                setSelectedToolId(null);
            }
        };

        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const handleLogout = () => {
        setIsAuthenticated(false);
        // In real app, clear auth tokens
    };

    if (!isAuthenticated) {
        return <LoginPage onLogin={() => setIsAuthenticated(true)} />;
    }

    return (
        <div className="app">
            <Navbar onLogout={handleLogout} />
            <main className="main-content">
                {currentView === 'dashboard' && <Dashboard />}
                {currentView === 'detail' && selectedToolId && <ToolDetail toolId={selectedToolId} />}
            </main>
            <Footer />
        </div>
    );
}

function Navbar({ onLogout }) {
    return (
        <nav className="navbar">
            <div className="navbar-content">
                <div className="navbar-logo">
                    <a href="#/">🔧 Digital Tool Room</a>
                </div>
                <ul className="navbar-nav">
                    <li><a href="#/" className="navbar-link">Dashboard</a></li>
                    <li><span className="navbar-user">👤 Customer Portal</span></li>
                </ul>
            </div>
        </nav>
    );
}

function LoginPage({ onLogin }) {
    const [credentials, setCredentials] = useState({ username: '', password: '' });

    const handleSubmit = (e) => {
        e.preventDefault();
        // Mock authentication - accept any credentials
        onLogin();
    };

    return (
        <div className="login-page">
            <div className="login-container">
                <div className="login-card card">
                    <div className="login-header">
                        <h1>🔧 Digital Tool Room</h1>
                        <p className="text-muted">Werkzeugbau Berger GmbH</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="form-group">
                            <label htmlFor="username">Username</label>
                            <input
                                type="text"
                                id="username"
                                className="input"
                                placeholder="Enter your username"
                                value={credentials.username}
                                onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                className="input"
                                placeholder="Enter your password"
                                value={credentials.password}
                                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                                required
                            />
                        </div>

                        <button type="submit" className="btn btn-primary login-btn">
                            Sign In
                        </button>
                    </form>

                    <div className="login-footer">
                        <p className="text-muted">
                            Demo Mode: Enter any credentials to access the portal
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Footer() {
    return (
        <footer className="footer">
            <div className="footer-content">
                <p>
                    © 2025 Werkzeugbau Berger GmbH | Digital Tool Room powered by{' '}
                    <a href="https://eclipse.dev/basyx/" target="_blank" rel="noopener noreferrer">
                        Eclipse BaSyx
                    </a>
                </p>
                <p className="text-muted">
                    Industry 4.0 compliant | Asset Administration Shell (AAS) standard
                </p>
            </div>
        </footer>
    );
}

export default App;
