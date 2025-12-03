# Digital Tool Room - Customer Portal

## Overview

The **Digital Tool Room** is an Industry 4.0 compliant customer portal for Werkzeugbau Berger GmbH, built using the **Asset Administration Shell (AAS)** standard. This solution addresses critical pain points in mold manufacturing by providing real-time transparency, eliminating data silos, and enabling bi-directional communication throughout the tool lifecycle.

## 🎯 Key Features

- **Real-Time Status Updates**: Live manufacturing progress replacing manual 14-day PDF reports
- **Unified Data Access**: Single source of truth for CAD files, certificates, technical specs, and documentation
- **Bi-Directional Communication**: Customers can submit service requests and upload damage reports
- **Lifecycle Tracking**: Complete tool history from order to delivery and beyond (5+ years)
- **Standards Compliant**: Implements IDTA standard submodels for interoperability
- **Modern UI**: Glassmorphism design with responsive layout and micro-animations

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐      ┌──────────────┐
│   ProLeiS   │─────▶│ Bridge       │─────▶│   BaSyx     │◀────▶│   Customer   │
│   (Mock)    │      │ Service      │      │   AAS       │      │   Portal     │
│  Database   │      │  (Python)    │      │  Server     │      │   (React)    │
└─────────────┘      └──────────────┘      └─────────────┘      └──────────────┘
                                                   │
                                                   ▼
                                            ┌─────────────┐
                                            │   BaSyx     │
                                            │  Registry   │
                                            └─────────────┘
```

### Components

1. **PostgreSQL Mock Database**: Simulates ProLeiS MES system with realistic tool data
2. **Python Bridge Service**: Synchronizes ProLeiS data to BaSyx AAS (10-second polling)
3. **Eclipse BaSyx**: Industry 4.0 middleware hosting digital twin shells
4. **React Frontend**: Modern customer portal with real-time updates

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for local frontend development)
- Python 3.9+ (for bridge service)

### Start All Services

```bash
# Clone and navigate to project
cd digital-tool-room

# Copy environment configuration
cp .env.example .env

# Start infrastructure (BaSyx, PostgreSQL, Adminer)
docker-compose up -d

# Wait for services to be ready (~30 seconds)
docker-compose logs -f
```

### Run Bridge Service

```bash
cd backend/bridge-service
pip install -r requirements.txt
python connector.py
```

### Run Frontend (Development)

```bash
cd frontend
npm install
npm run dev
```

Access the portal at: **http://localhost:5173**

## 📊 Service Endpoints

| Service | URL | Description |
|---------|-----|-------------|
| Customer Portal | http://localhost:5173 | Main user interface |
| BaSyx AAS Server | http://localhost:4001 | AAS REST API |
| BaSyx Registry | http://localhost:4000 | AAS discovery service |
| BaSyx GUI | http://localhost:3000 | Development tool for AAS inspection |
| PostgreSQL | localhost:5432 | Mock ProLeiS database |
| Adminer | http://localhost:8080 | Database management UI |

## 🔐 Demo Credentials

**Customer Portal Login**: Enter any username/password (mock authentication)

**Database Access** (Adminer):
- System: PostgreSQL
- Server: postgres
- Username: proleis
- Password: proleis123
- Database: proleis

## 📁 AAS Submodels (IDTA Standards)

The solution implements the following standardized submodels:

### 1. Digital Nameplate (IDTA 02006-2-0)
- Manufacturer information
- Serial numbers
- Year of construction
- Contact details

### 2. Handover Documentation (IDTA 02004-1-2)
- CAD files (.STEP format)
- Certificates (Steel, CE)
- Technical drawings
- Operation manuals

### 3. Technical Data
- Dimensions (L × W × H)
- Weight
- Steel grade specifications
- Hardness values
- Cavity count

### 4. Operational Data (Custom)
- Current manufacturing process
- Completion percentage
- Real-time status
- Process history
- Current operator

### 5. Service Request (IDTA 02014)
- Customer-submitted tickets
- Issue descriptions
- Urgency levels
- Image uploads
- Resolution tracking

## 🎨 UI Features

### Dashboard
- Grid view of all tools
- Search by tool ID, name, or customer
- Filter by status (In Production, Delivered, Maintenance)
- Real-time progress bars
- Auto-refresh every 30 seconds

### Tool Detail View
- **Overview Tab**: General information and current status
- **Manufacturing Timeline**: Visual process flow with completion markers
- **Technical Specs Tab**: Detailed specifications
- **Documents Tab**: Downloadable certificates and CAD files
- **Service History Tab**: Past maintenance and customer requests

### Service Request Form
- Issue type selection (Repair, Maintenance, Modification)
- Urgency levels
- Image upload for damage documentation
- Data sovereignty notice (IDS Connector mention)

## 🔄 Data Flow Example

### Scenario: Real-Time Status Update

1. **ProLeiS Update**: Tool status changes from "Milling" to "Polishing"
2. **Bridge Detection**: Python service detects change in database
3. **AAS Update**: Bridge updates `OperationalData` submodel via BaSyx API
4. **Portal Refresh**: Customer portal auto-refreshes and displays new status
5. **Timeline Update**: Manufacturing timeline shows "Polishing" as in-progress

### Scenario: Bi-Directional Communication

1. **Customer Action**: Reports "Pin broken" via service request form
2. **Image Upload**: Uploads photo of damaged part
3. **AAS Write**: Portal writes to `ServiceRequest` submodel
4. **Persistence**: Request stored in tool's lifecycle history
5. **Berger Notification**: Service team receives alert (future enhancement)

## 🛠️ Development

### Project Structure

```
digital-tool-room/
├── backend/
│   ├── aas-models/          # AAS submodel JSON definitions
│   ├── bridge-service/      # Python ProLeiS → BaSyx connector
│   └── mock-proleis/        # Database schema and seed data
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Dashboard, ToolDetail
│   │   ├── services/        # BaSyx API client
│   │   └── styles/          # CSS design system
│   ├── index.html
│   └── package.json
├── docker-compose.yml
└── README.md
```

### Adding New Tools

1. Insert into PostgreSQL:
```sql
INSERT INTO tools (tool_id, customer_id, tool_name, tool_type, current_process, completion_percentage, status)
VALUES ('WZB-2025-003', 'CUST-001', 'New Mold', 'Injection Mold', 'Design', 10, 'In Production');
```

2. Bridge service will automatically sync to BaSyx
3. Tool appears in customer portal within 10 seconds

## 🧪 Testing

### Manual Verification

1. **Start all services** via Docker Compose
2. **Access BaSyx GUI** at http://localhost:3000 to inspect AAS shells
3. **Open Customer Portal** at http://localhost:5173
4. **Simulate status change**:
   ```bash
   docker exec -it proleis-mock-db psql -U proleis -c \
     "UPDATE tools SET current_process='Assembly', completion_percentage=90 WHERE tool_id='WZB-2025-001';"
   ```
5. **Verify update** in portal (wait 10-30 seconds for auto-refresh)

### Test Service Request

1. Navigate to tool detail page
2. Click "Report Issue"
3. Fill form and upload image
4. Submit and verify in "Service History" tab

## 🌐 Industry 4.0 Compliance

### Standards Implemented
- **AAS Metamodel**: IDTA 01001-3-0
- **Digital Nameplate**: IDTA 02006-2-0
- **Handover Documentation**: IDTA 02004-1-2
- **Service Request Notification**: IDTA 02014 (draft)

### Data Sovereignty
The UI displays data usage policy labels indicating IDS Connector integration. Full implementation would include:
- Usage policies (e.g., "Maintenance Only")
- Data access logging
- Automated data deletion after lifecycle end

## 📝 Future Enhancements

- [ ] Real BaSyx integration (currently using mock data in frontend)
- [ ] Full IDS Connector implementation
- [ ] QR code generation for physical tools
- [ ] Email notifications for service requests
- [ ] Multi-language support (German/English)
- [ ] Mobile app (React Native)
- [ ] Integration with real ProLeiS system
- [ ] Advanced analytics dashboard

## 📄 License

This project is a demonstration for the "Xchange 4 Industry" Makeathon.

## 🤝 Credits

- **Eclipse BaSyx**: https://eclipse.dev/basyx/
- **IDTA Submodel Templates**: https://industrialdigitaltwin.org/
- **Werkzeugbau Berger GmbH**: Problem statement provider

---

**Built with ❤️ for Industry 4.0 interoperability**
