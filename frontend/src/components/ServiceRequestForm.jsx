import React, { useState } from 'react';
import './ServiceRequestForm.css';

function ServiceRequestForm({ toolId, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        request_type: 'Repair',
        description: '',
        urgency: 'Normal',
        image: null
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    image: reader.result
                }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const requestData = {
            ...formData,
            tool_id: toolId,
            submitted_by: 'Customer Portal User', // In real app, get from auth
            submitted_date: new Date().toISOString(),
            status: 'Open'
        };

        onSubmit(requestData);
    };

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Report Service Issue</h2>
                    <button className="modal-close" onClick={onCancel}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="service-request-form">
                    <div className="form-group">
                        <label htmlFor="request_type">Issue Type *</label>
                        <select
                            id="request_type"
                            name="request_type"
                            className="input"
                            value={formData.request_type}
                            onChange={handleChange}
                            required
                        >
                            <option value="Repair">Repair</option>
                            <option value="Maintenance">Maintenance</option>
                            <option value="Modification">Modification</option>
                            <option value="Question">Question</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="urgency">Urgency *</label>
                        <select
                            id="urgency"
                            name="urgency"
                            className="input"
                            value={formData.urgency}
                            onChange={handleChange}
                            required
                        >
                            <option value="Low">Low</option>
                            <option value="Normal">Normal</option>
                            <option value="High">High</option>
                            <option value="Critical">Critical</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description *</label>
                        <textarea
                            id="description"
                            name="description"
                            className="input textarea"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Please describe the issue in detail..."
                            required
                            rows="5"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="image">Upload Image (Optional)</label>
                        <input
                            type="file"
                            id="image"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="file-input"
                        />
                        {formData.image && (
                            <div className="image-preview">
                                <img src={formData.image} alt="Preview" />
                                <button
                                    type="button"
                                    className="remove-image"
                                    onClick={() => setFormData(prev => ({ ...prev, image: null }))}
                                >
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={onCancel}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary">
                            Submit Request
                        </button>
                    </div>
                </form>

                <div className="data-sovereignty-notice">
                    <p>
                        🔒 <strong>Data Sovereignty:</strong> This data is shared via secure IDS Connector.
                        Usage is restricted to maintenance and service purposes only.
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ServiceRequestForm;
