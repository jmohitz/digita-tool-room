import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import basyxAPI from '../services/basyx-api';
import ServiceRequestForm from '../components/ServiceRequestForm';
import './ToolDetail.css';

function ToolDetail() {
    const { toolId } = useParams();
    const [tool, setTool] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [showServiceForm, setShowServiceForm] = useState(false);

    useEffect(() => {
        loadToolDetails();
        // Auto-refresh every 30 seconds
        const interval = setInterval(loadToolDetails, 30000);
        return () => clearInterval(interval);
    }, [toolId]);

    const loadToolDetails = async () => {
        try {
            const data = await basyxAPI.getToolDetails(toolId);
            setTool(data);
        } catch (error) {
            console.error('Failed to load tool details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleServiceRequestSubmit = async (requestData) => {
        try {
            await basyxAPI.submitServiceRequest(toolId, requestData);
            setShowServiceForm(false);
            loadToolDetails(); // Refresh to show new request
        } catch (error) {
            console.error('Failed to submit service request:', error);
            alert('Failed to submit service request. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading tool details...</p>
            </div>
        );
    }

    if (!tool) {
        return (
            <div className="container">
                <div className="card">
                    <h2>Tool not found</h2>
                    <p>The requested tool could not be found.</p>
                    <a href="#/" className="btn btn-primary">Back to Dashboard</a>
                </div>
            </div>
        );
    }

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

    const getProcessStatusIcon = (status) => {
        switch (status) {
            case 'Completed':
                return '✓';
            case 'In Progress':
                return '⟳';
            case 'Pending':
                return '○';
            default:
                return '○';
        }
    };

    return (
        <div className="tool-detail">
            <div className="tool-detail-header">
                <div>
                    <a href="#/" className="back-link">← Back to Dashboard</a>
                    <h1>{tool.tool_id}</h1>
                    <p className="tool-subtitle">{tool.tool_name}</p>
                </div>
                <div className="header-actions">
                    <span className={`badge ${getStatusBadgeClass(tool.status)}`}>
                        {tool.status}
                    </span>
                    <button className="btn btn-primary" onClick={() => setShowServiceForm(true)}>
                        📝 Report Issue
                    </button>
                </div>
            </div>

            <div className="tool-detail-tabs">
                <button
                    className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    Overview
                </button>
                <button
                    className={`tab ${activeTab === 'timeline' ? 'active' : ''}`}
                    onClick={() => setActiveTab('timeline')}
                >
                    Manufacturing Timeline
                </button>
                <button
                    className={`tab ${activeTab === 'specs' ? 'active' : ''}`}
                    onClick={() => setActiveTab('specs')}
                >
                    Technical Specs
                </button>
                <button
                    className={`tab ${activeTab === 'documents' ? 'active' : ''}`}
                    onClick={() => setActiveTab('documents')}
                >
                    Documents
                </button>
                <button
                    className={`tab ${activeTab === 'service' ? 'active' : ''}`}
                    onClick={() => setActiveTab('service')}
                >
                    Service History
                </button>
            </div>

            <div className="tool-detail-content">
                {activeTab === 'overview' && (
                    <div className="overview-tab">
                        <div className="overview-grid">
                            <div className="card">
                                <h3>General Information</h3>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <span className="info-label">Tool Type</span>
                                        <span className="info-value">{tool.tool_type}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Customer</span>
                                        <span className="info-value">{tool.customer_name}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Order Number</span>
                                        <span className="info-value">{tool.order_number}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Order Date</span>
                                        <span className="info-value">{new Date(tool.order_date).toLocaleDateString()}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="info-label">Planned Delivery</span>
                                        <span className="info-value">{new Date(tool.planned_delivery).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="card">
                                <h3>Current Status</h3>
                                <div className="status-display">
                                    <div className="status-icon">⚙️</div>
                                    <div className="status-text">
                                        <h4>{tool.current_process}</h4>
                                        <p className="text-muted">Current manufacturing stage</p>
                                    </div>
                                </div>
                                <div className="progress-section mt-2">
                                    <div className="flex-between">
                                        <span className="progress-label">Overall Progress</span>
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
                        </div>
                    </div>
                )}

                {activeTab === 'timeline' && (
                    <div className="timeline-tab">
                        <div className="card">
                            <h3>Manufacturing Process Timeline</h3>
                            <div className="timeline">
                                {tool.processes?.map((process, index) => (
                                    <div key={index} className={`timeline-item ${process.status.toLowerCase().replace(' ', '-')}`}>
                                        <div className="timeline-marker">
                                            <span className="timeline-icon">{getProcessStatusIcon(process.status)}</span>
                                        </div>
                                        <div className="timeline-content">
                                            <div className="timeline-header">
                                                <h4>{process.name}</h4>
                                                <span className={`badge badge-${process.status.toLowerCase().replace(' ', '-')}`}>
                                                    {process.status}
                                                </span>
                                            </div>
                                            {process.operator && (
                                                <p className="timeline-operator">Operator: {process.operator}</p>
                                            )}
                                            {process.start_date && (
                                                <p className="timeline-dates">
                                                    {new Date(process.start_date).toLocaleDateString()}
                                                    {process.end_date && ` - ${new Date(process.end_date).toLocaleDateString()}`}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'specs' && (
                    <div className="specs-tab">
                        <div className="card">
                            <h3>Technical Specifications</h3>
                            {tool.technical_specs && (
                                <div className="specs-grid">
                                    <div className="spec-item">
                                        <span className="spec-label">Dimensions (L × W × H)</span>
                                        <span className="spec-value">
                                            {tool.technical_specs.length} × {tool.technical_specs.width} × {tool.technical_specs.height} mm
                                        </span>
                                    </div>
                                    <div className="spec-item">
                                        <span className="spec-label">Weight</span>
                                        <span className="spec-value">{tool.technical_specs.weight} kg</span>
                                    </div>
                                    <div className="spec-item">
                                        <span className="spec-label">Steel Grade</span>
                                        <span className="spec-value">{tool.technical_specs.steel_grade}</span>
                                    </div>
                                    <div className="spec-item">
                                        <span className="spec-label">Hardness</span>
                                        <span className="spec-value">{tool.technical_specs.hardness}</span>
                                    </div>
                                    {tool.technical_specs.cavity_count && (
                                        <div className="spec-item">
                                            <span className="spec-label">Cavity Count</span>
                                            <span className="spec-value">{tool.technical_specs.cavity_count}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'documents' && (
                    <div className="documents-tab">
                        <div className="card">
                            <h3>Handover Documentation</h3>
                            <div className="documents-list">
                                {tool.documents?.map((doc, index) => (
                                    <div key={index} className="document-item">
                                        <div className="document-icon">📄</div>
                                        <div className="document-info">
                                            <h4>{doc.name}</h4>
                                            <p className="text-muted">{doc.type} • {doc.size}</p>
                                        </div>
                                        <button className="btn btn-secondary">Download</button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'service' && (
                    <div className="service-tab">
                        <div className="card">
                            <h3>Service Request History</h3>
                            {tool.service_requests && tool.service_requests.length > 0 ? (
                                <div className="service-requests-list">
                                    {tool.service_requests.map((request, index) => (
                                        <div key={index} className="service-request-item">
                                            <div className="service-request-header">
                                                <h4>{request.request_type}</h4>
                                                <span className={`badge badge-${request.status.toLowerCase()}`}>
                                                    {request.status}
                                                </span>
                                            </div>
                                            <p>{request.description}</p>
                                            <p className="text-muted">
                                                Submitted by {request.submitted_by} on {new Date(request.submitted_date).toLocaleDateString()}
                                            </p>
                                            {request.resolution_notes && (
                                                <div className="resolution-notes">
                                                    <strong>Resolution:</strong> {request.resolution_notes}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted">No service requests yet.</p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {showServiceForm && (
                <ServiceRequestForm
                    toolId={toolId}
                    onSubmit={handleServiceRequestSubmit}
                    onCancel={() => setShowServiceForm(false)}
                />
            )}
        </div>
    );
}

export default ToolDetail;
