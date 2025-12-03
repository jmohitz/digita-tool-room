/**
 * BaSyx API Client
 * Handles all communication with Eclipse BaSyx AAS Server and Registry
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4001';
const REGISTRY_URL = import.meta.env.VITE_REGISTRY_URL || 'http://localhost:4000/registry';

/**
 * Mock data for demonstration when BaSyx is not available
 */
const MOCK_TOOLS = [
    {
        tool_id: 'WZB-2025-001',
        tool_name: 'Injection Mold - Dashboard Component',
        customer_name: 'Automotive Solutions GmbH',
        current_process: 'CNC Milling',
        completion_percentage: 65,
        status: 'In Production',
        order_date: '2025-01-15',
        planned_delivery: '2025-04-30'
    },
    {
        tool_id: 'WZB-2025-002',
        tool_name: 'Die Casting Tool - Housing',
        customer_name: 'Electronics Manufacturing AG',
        current_process: 'EDM Processing',
        completion_percentage: 45,
        status: 'In Production',
        order_date: '2025-01-10',
        planned_delivery: '2025-03-20'
    },
    {
        tool_id: 'WZB-2024-087',
        tool_name: 'Injection Mold - Connector Housing',
        customer_name: 'Automotive Solutions GmbH',
        current_process: 'Delivered',
        completion_percentage: 100,
        status: 'Delivered',
        order_date: '2024-10-05',
        planned_delivery: '2024-12-15'
    },
    {
        tool_id: 'WZB-2024-091',
        tool_name: 'Stamping Die - Bracket',
        customer_name: 'Precision Parts International',
        current_process: 'Assembly',
        completion_percentage: 80,
        status: 'In Production',
        order_date: '2024-11-01',
        planned_delivery: '2025-02-28'
    }
];

const MOCK_TOOL_DETAILS = {
    'WZB-2025-001': {
        tool_id: 'WZB-2025-001',
        tool_name: 'Injection Mold - Dashboard Component',
        tool_type: 'Injection Mold',
        customer_name: 'Automotive Solutions GmbH',
        order_number: 'ORD-2025-0042',
        order_date: '2025-01-15',
        planned_delivery: '2025-04-30',
        current_process: 'CNC Milling',
        completion_percentage: 65,
        status: 'In Production',
        technical_specs: {
            length: 850,
            width: 650,
            height: 420,
            weight: 1850,
            steel_grade: '1.2343 (X37CrMoV5-1)',
            hardness: '48-52 HRC',
            cavity_count: 2
        },
        processes: [
            { name: 'CAD Design', status: 'Completed', start_date: '2025-01-16', end_date: '2025-01-25', operator: 'M. Schmidt' },
            { name: 'Material Procurement', status: 'Completed', start_date: '2025-01-20', end_date: '2025-02-05' },
            { name: 'Rough Milling', status: 'Completed', start_date: '2025-02-06', end_date: '2025-02-20', operator: 'J. Müller' },
            { name: 'Heat Treatment', status: 'Completed', start_date: '2025-02-21', end_date: '2025-02-28' },
            { name: 'CNC Milling', status: 'In Progress', start_date: '2025-03-01', operator: 'T. Weber' },
            { name: 'EDM Processing', status: 'Pending' },
            { name: 'Polishing', status: 'Pending' },
            { name: 'Assembly', status: 'Pending' },
            { name: 'Quality Inspection', status: 'Pending' },
            { name: 'T1 Sampling', status: 'Pending' }
        ],
        documents: [
            { type: 'CAD File', name: 'WZB-2025-001_Assembly.step', size: '15.4 MB' },
            { type: 'Certificate', name: 'Steel_Certificate_1.2343.pdf', size: '245 KB' },
            { type: 'Drawing', name: 'Technical_Drawing_Rev_A.pdf', size: '1.8 MB' },
            { type: 'Status Report', name: 'Status_Report_2025-02-28.pdf', size: '580 KB' }
        ],
        service_requests: []
    }
};

class BaSyxAPI {
    constructor() {
        this.useMockData = true; // Set to false when BaSyx is running
    }

    /**
     * Fetch list of all tools from AAS Registry
     */
    async getToolList() {
        if (this.useMockData) {
            return new Promise(resolve => {
                setTimeout(() => resolve(MOCK_TOOLS), 500);
            });
        }

        try {
            const response = await fetch(`${REGISTRY_URL}/api/v3.0/shell-descriptors`);
            if (!response.ok) throw new Error('Failed to fetch tools');
            const data = await response.json();
            return this.parseToolList(data);
        } catch (error) {
            console.error('Error fetching tool list:', error);
            return MOCK_TOOLS;
        }
    }

    /**
     * Fetch detailed information for a specific tool
     */
    async getToolDetails(toolId) {
        if (this.useMockData) {
            return new Promise(resolve => {
                setTimeout(() => resolve(MOCK_TOOL_DETAILS[toolId] || MOCK_TOOL_DETAILS['WZB-2025-001']), 500);
            });
        }

        try {
            const aasId = encodeURIComponent(`https://wzb-berger.de/ids/aas/${toolId}`);
            const response = await fetch(`${API_BASE_URL}/shells/${aasId}`);
            if (!response.ok) throw new Error('Failed to fetch tool details');
            const data = await response.json();
            return this.parseToolDetails(data);
        } catch (error) {
            console.error('Error fetching tool details:', error);
            return MOCK_TOOL_DETAILS[toolId];
        }
    }

    /**
     * Get real-time operational status from OperationalData submodel
     */
    async getOperationalStatus(toolId) {
        if (this.useMockData) {
            const tool = MOCK_TOOLS.find(t => t.tool_id === toolId);
            return new Promise(resolve => {
                setTimeout(() => resolve({
                    current_process: tool?.current_process || 'Unknown',
                    completion_percentage: tool?.completion_percentage || 0,
                    status: tool?.status || 'Unknown',
                    last_updated: new Date().toISOString()
                }), 300);
            });
        }

        try {
            const aasId = encodeURIComponent(`https://wzb-berger.de/ids/aas/${toolId}`);
            const submodelId = encodeURIComponent('https://wzb-berger.de/ids/sm/OperationalData');
            const response = await fetch(`${API_BASE_URL}/shells/${aasId}/aas/submodels/${submodelId}/submodel`);
            if (!response.ok) throw new Error('Failed to fetch operational status');
            const data = await response.json();
            return this.parseOperationalData(data);
        } catch (error) {
            console.error('Error fetching operational status:', error);
            return null;
        }
    }

    /**
     * Submit a service request (bi-directional communication)
     */
    async submitServiceRequest(toolId, requestData) {
        if (this.useMockData) {
            return new Promise(resolve => {
                setTimeout(() => resolve({
                    success: true,
                    request_id: `SR-${Date.now()}`,
                    message: 'Service request submitted successfully'
                }), 500);
            });
        }

        try {
            const aasId = encodeURIComponent(`https://wzb-berger.de/ids/aas/${toolId}`);
            const submodelId = encodeURIComponent('https://wzb-berger.de/ids/sm/ServiceRequest');

            const response = await fetch(
                `${API_BASE_URL}/shells/${aasId}/aas/submodels/${submodelId}/submodel/submodelElements/Requests`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(requestData)
                }
            );

            if (!response.ok) throw new Error('Failed to submit service request');
            return await response.json();
        } catch (error) {
            console.error('Error submitting service request:', error);
            throw error;
        }
    }

    /**
     * Get documents from HandoverDocumentation submodel
     */
    async getDocuments(toolId) {
        if (this.useMockData) {
            const details = MOCK_TOOL_DETAILS[toolId];
            return new Promise(resolve => {
                setTimeout(() => resolve(details?.documents || []), 300);
            });
        }

        try {
            const aasId = encodeURIComponent(`https://wzb-berger.de/ids/aas/${toolId}`);
            const submodelId = encodeURIComponent('https://wzb-berger.de/ids/sm/HandoverDocumentation');
            const response = await fetch(`${API_BASE_URL}/shells/${aasId}/aas/submodels/${submodelId}/submodel`);
            if (!response.ok) throw new Error('Failed to fetch documents');
            const data = await response.json();
            return this.parseDocuments(data);
        } catch (error) {
            console.error('Error fetching documents:', error);
            return [];
        }
    }

    // Helper methods to parse BaSyx responses
    parseToolList(data) {
        // Parse AAS Registry response to tool list
        return data.result?.map(shell => ({
            tool_id: this.extractToolId(shell.id),
            // ... parse other fields
        })) || [];
    }

    parseToolDetails(data) {
        // Parse AAS shell to tool details
        return {
            // ... parse submodels
        };
    }

    parseOperationalData(data) {
        // Parse OperationalData submodel
        const elements = data.submodelElements || [];
        return {
            current_process: this.findElementValue(elements, 'CurrentProcess'),
            completion_percentage: this.findElementValue(elements, 'CompletionPercentage'),
            status: this.findElementValue(elements, 'Status'),
            last_updated: this.findElementValue(elements, 'LastUpdated')
        };
    }

    parseDocuments(data) {
        // Parse HandoverDocumentation submodel
        return [];
    }

    findElementValue(elements, idShort) {
        const element = elements.find(e => e.idShort === idShort);
        return element?.value || null;
    }

    extractToolId(aasId) {
        return aasId.split('/').pop();
    }
}

export default new BaSyxAPI();
