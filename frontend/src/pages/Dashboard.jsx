import React, { useState, useEffect } from 'react';
import basyxAPI from '../services/basyx-api';
import './Dashboard.css';

function Dashboard() {
    const [tools, setTools] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        loadTools();
        // Auto-refresh every 30 seconds
        const interval = setInterval(loadTools, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadTools = async () => {
        try {
            const data = await basyxAPI.getToolList();
            setTools(data);
        } catch (error) {
            console.error('Failed to load tools:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredTools = tools.filter(tool => {
        const matchesSearch = tool.tool_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tool.tool_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tool.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' || tool.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'In Production':
                return 'badge-production';
            case 'Delivered':
                return 'badge-delivered';
            case 'In Maintenance':
                return 'badge-maintenance';
            default:
                return 'badge-production';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'In Production':
                return '🔵';
            case 'Delivered':
                return '🟢';
            case 'In Maintenance':
                return '🟡';
            default:
                return '⚪';
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading tools...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Tool Dashboard</h1>
                    <p className="text-muted">Real-time overview of all manufacturing tools</p>
                </div>
                <button className="btn btn-primary" onClick={loadTools}>
                    <span>🔄</span> Refresh
                </button>
            </div>

            <div className="dashboard-filters">
                <input
                    type="text"
                    className="input search-input"
                    placeholder="Search by tool ID, name, or customer..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <div className="filter-buttons">
                    <button
                        className={`filter-btn ${filterStatus === 'all' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('all')}
                    >
                        All ({tools.length})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'In Production' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('In Production')}
                    >
                        In Production ({tools.filter(t => t.status === 'In Production').length})
                    </button>
                    <button
                        className={`filter-btn ${filterStatus === 'Delivered' ? 'active' : ''}`}
                        onClick={() => setFilterStatus('Delivered')}
                    >
                        Delivered ({tools.filter(t => t.status === 'Delivered').length})
                    </button>
                </div>
            </div>

            <div className="tools-grid">
                {filteredTools.map(tool => (
                    <div key={tool.tool_id} className="tool-card card fade-in">
                        <div className="tool-card-header">
                            <div>
                                <h3>{tool.tool_id}</h3>
                                <p className="tool-name">{tool.tool_name}</p>
                            </div>
                            <span className={`badge ${getStatusBadgeClass(tool.status)}`}>
                                {getStatusIcon(tool.status)} {tool.status}
                            </span>
                        </div>

                        <div className="tool-card-body">
                            <div className="tool-info">
                                <div className="info-item">
                                    <span className="info-label">Customer</span>
                                    <span className="info-value">{tool.customer_name}</span>
                                </div>
                                <div className="info-item">
                                    <span className="info-label">Current Process</span>
                                    <span className="info-value">{tool.current_process}</span>
                                </div>
                                <div className="info-item">
                                    <span className="info-label">Delivery Date</span>
                                    <span className="info-value">{new Date(tool.planned_delivery).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="progress-section">
                                <div className="flex-between">
                                    <span className="progress-label">Progress</span>
                                    <span className="progress-percentage">{tool.completion_percentage}%</span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{ width: `${tool.completion_percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        <div className="tool-card-footer">
                            <a href={`#/tool/${tool.tool_id}`} className="btn btn-secondary">
                                View Details →
                            </a>
                        </div>
                    </div>
                ))}
            </div>

            {filteredTools.length === 0 && (
                <div className="empty-state">
                    <p>No tools found matching your criteria.</p>
                </div>
            )}
        </div>
    );
}

export default Dashboard;
