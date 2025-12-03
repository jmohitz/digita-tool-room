# Digital Tool Room - Quick Start Guide

## 🚀 Getting Started

### Option 1: Full Stack (Requires Docker + Node.js + Python)

```bash
# 1. Start infrastructure
cd /home/student/.gemini/antigravity/scratch/digital-tool-room
docker-compose up -d

# 2. Install and run bridge service
cd backend/bridge-service
pip install -r requirements.txt
python connector.py &

# 3. (Optional) Run simulator for live updates
cd ../mock-proleis
python simulator.py &

# 4. Install and run frontend
cd ../../frontend
npm install
npm run dev
```

Access portal at: **http://localhost:5173**

### Option 2: Frontend Only (Mock Data Demo)

The frontend works standalone with mock data:

```bash
cd /home/student/.gemini/antigravity/scratch/digital-tool-room/frontend
npm install
npm run dev
```

No backend required! Mock data is built into the BaSyx API client.

### Option 3: Backend Only (Docker)

Test the infrastructure without frontend:

```bash
cd /home/student/.gemini/antigravity/scratch/digital-tool-room
docker-compose up -d

# Access services:
# - BaSyx GUI: http://localhost:3000
# - Adminer (DB): http://localhost:8080
# - BaSyx API: http://localhost:4001/shells
```

## 📊 Project Structure

```
digital-tool-room/
├── backend/
│   ├── aas-models/              # 5 IDTA-compliant submodels
│   │   ├── digital-nameplate.json
│   │   ├── technical-data.json
│   │   ├── handover-documentation.json
│   │   ├── operational-data.json
│   │   └── service-request.json
│   ├── bridge-service/          # Python ProLeiS → BaSyx sync
│   │   ├── connector.py
│   │   └── requirements.txt
│   └── mock-proleis/            # PostgreSQL mock database
│       ├── schema.sql
│       ├── seed-data.sql
│       └── simulator.py
├── frontend/
│   ├── src/
│   │   ├── components/          # ServiceRequestForm
│   │   ├── pages/               # Dashboard, ToolDetail
│   │   ├── services/            # BaSyx API client
│   │   ├── App.jsx
│   │   └── index.css
│   ├── index.html
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🎯 Key Features Implemented

✅ **Dashboard**: Grid view with search, filters, real-time progress  
✅ **Tool Detail**: Tabbed interface (Overview, Timeline, Specs, Documents, Service)  
✅ **Service Requests**: Bi-directional form with image upload  
✅ **Real-Time Updates**: Auto-refresh every 30 seconds  
✅ **Modern UI**: Glassmorphism, gradients, micro-animations  
✅ **Standards Compliant**: 5 IDTA submodels  

## 🔧 Demo Scenarios

### Scenario 1: View Manufacturing Progress

1. Open portal: http://localhost:5173
2. Login with any credentials (demo mode)
3. See 4 tools in dashboard
4. Click "WZB-2025-001" for details
5. View "Manufacturing Timeline" tab

### Scenario 2: Submit Service Request

1. Navigate to tool detail
2. Click "📝 Report Issue"
3. Fill form:
   - Type: Repair
   - Urgency: High
   - Description: "Pin broken"
   - Upload image
4. Submit and verify in "Service History"

### Scenario 3: Simulate Live Update

```bash
# Update tool status in database
docker exec -it proleis-mock-db psql -U proleis -c \
  "UPDATE tools SET current_process='Polishing', completion_percentage=90 WHERE tool_id='WZB-2025-001';"

# Wait 10-30 seconds, refresh portal to see update
```

## 📝 Notes

- **Frontend Mock Data**: Works without backend for quick demos
- **Bridge Service**: Requires PostgreSQL running (via Docker)
- **Simulator**: Optional, creates random status updates
- **Node.js**: Required for frontend development

## 🆘 Troubleshooting

**Port conflicts?**
```bash
# Check what's using ports
lsof -i :4001  # BaSyx
lsof -i :5432  # PostgreSQL
lsof -i :5173  # Vite
```

**Database not initialized?**
```bash
docker-compose down -v  # Remove volumes
docker-compose up -d    # Recreate
```

**Frontend not loading?**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## 📚 Documentation

- [README.md](file:///home/student/.gemini/antigravity/scratch/digital-tool-room/README.md) - Full documentation
- [walkthrough.md](file:///home/student/.gemini/antigravity/brain/38da291a-e617-4ac7-81a8-90f966ab8c13/walkthrough.md) - Implementation details
- [implementation_plan.md](file:///home/student/.gemini/antigravity/brain/38da291a-e617-4ac7-81a8-90f966ab8c13/implementation_plan.md) - Architecture plan

---

**Ready for Makeathon Demo!** 🎉
