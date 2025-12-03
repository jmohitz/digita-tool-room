"""
ProLeiS to BaSyx Bridge Service
Synchronizes data from mock ProLeiS database to Eclipse BaSyx AAS Server
"""

import os
import time
import logging
from datetime import datetime
from typing import Dict, List, Optional
import psycopg2
from psycopg2.extras import RealDictCursor
import requests
import json

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class ProLeisAdapter:
    """Adapter for reading data from mock ProLeiS database"""
    
    def __init__(self, db_config: Dict[str, str]):
        self.db_config = db_config
        self.connection = None
    
    def connect(self):
        """Establish database connection"""
        try:
            self.connection = psycopg2.connect(
                host=self.db_config['host'],
                port=self.db_config['port'],
                database=self.db_config['database'],
                user=self.db_config['user'],
                password=self.db_config['password']
            )
            logger.info("Connected to ProLeiS database")
        except Exception as e:
            logger.error(f"Failed to connect to database: {e}")
            raise
    
    def get_all_tools(self) -> List[Dict]:
        """Fetch all tools from database"""
        if not self.connection:
            self.connect()
        
        try:
            with self.connection.cursor(cursor_factory=RealDictCursor) as cursor:
                cursor.execute("""
                    SELECT t.*, c.company_name, c.contact_email
                    FROM tools t
                    LEFT JOIN customers c ON t.customer_id = c.customer_id
                    ORDER BY t.tool_id
                """)
                tools = cursor.fetchall()
                return [dict(tool) for tool in tools]
        except Exception as e:
            logger.error(f"Error fetching tools: {e}")
            return []
    
    def get_tool_details(self, tool_id: str) -> Optional[Dict]:
        """Fetch detailed information for a specific tool"""
        if not self.connection:
            self.connect()
        
        try:
            with self.connection.cursor(cursor_factory=RealDictCursor) as cursor:
                # Get tool basic info
                cursor.execute("""
                    SELECT t.*, c.company_name, c.contact_email
                    FROM tools t
                    LEFT JOIN customers c ON t.customer_id = c.customer_id
                    WHERE t.tool_id = %s
                """, (tool_id,))
                tool = cursor.fetchone()
                
                if not tool:
                    return None
                
                tool = dict(tool)
                
                # Get processes
                cursor.execute("""
                    SELECT * FROM processes
                    WHERE tool_id = %s
                    ORDER BY process_order
                """, (tool_id,))
                tool['processes'] = [dict(p) for p in cursor.fetchall()]
                
                # Get technical specs
                cursor.execute("""
                    SELECT * FROM technical_specs
                    WHERE tool_id = %s
                """, (tool_id,))
                tool['technical_specs'] = [dict(s) for s in cursor.fetchall()]
                
                # Get documents
                cursor.execute("""
                    SELECT * FROM documents
                    WHERE tool_id = %s
                """, (tool_id,))
                tool['documents'] = [dict(d) for d in cursor.fetchall()]
                
                # Get service requests
                cursor.execute("""
                    SELECT * FROM service_requests
                    WHERE tool_id = %s
                    ORDER BY submitted_date DESC
                """, (tool_id,))
                tool['service_requests'] = [dict(r) for r in cursor.fetchall()]
                
                return tool
        except Exception as e:
            logger.error(f"Error fetching tool details for {tool_id}: {e}")
            return None
    
    def close(self):
        """Close database connection"""
        if self.connection:
            self.connection.close()
            logger.info("Closed ProLeiS database connection")


class BaSyxClient:
    """Client for interacting with Eclipse BaSyx AAS Server"""
    
    def __init__(self, server_url: str, registry_url: str):
        self.server_url = server_url.rstrip('/')
        self.registry_url = registry_url.rstrip('/')
        self.session = requests.Session()
    
    def create_aas(self, aas_data: Dict) -> bool:
        """Create a new AAS in BaSyx server"""
        try:
            response = self.session.post(
                f"{self.server_url}/shells",
                json=aas_data,
                headers={'Content-Type': 'application/json'}
            )
            if response.status_code in [200, 201]:
                logger.info(f"Created AAS: {aas_data.get('id')}")
                return True
            else:
                logger.warning(f"Failed to create AAS: {response.status_code} - {response.text}")
                return False
        except Exception as e:
            logger.error(f"Error creating AAS: {e}")
            return False
    
    def update_submodel_property(self, aas_id: str, submodel_id: str, property_path: str, value: any) -> bool:
        """Update a property in a submodel"""
        try:
            # Encode IDs for URL
            from urllib.parse import quote
            aas_id_encoded = quote(aas_id, safe='')
            submodel_id_encoded = quote(submodel_id, safe='')
            
            url = f"{self.server_url}/shells/{aas_id_encoded}/aas/submodels/{submodel_id_encoded}/submodel/submodelElements/{property_path}/value"
            
            response = self.session.put(
                url,
                json=value,
                headers={'Content-Type': 'application/json'}
            )
            
            if response.status_code in [200, 204]:
                logger.debug(f"Updated {property_path} = {value}")
                return True
            else:
                logger.warning(f"Failed to update property: {response.status_code}")
                return False
        except Exception as e:
            logger.error(f"Error updating submodel property: {e}")
            return False


class BridgeService:
    """Main bridge service orchestrating data synchronization"""
    
    def __init__(self, db_config: Dict, basyx_server_url: str, basyx_registry_url: str, poll_interval: int = 10):
        self.proleis = ProLeisAdapter(db_config)
        self.basyx = BaSyxClient(basyx_server_url, basyx_registry_url)
        self.poll_interval = poll_interval
        self.last_sync_state = {}
    
    def sync_tool_to_aas(self, tool_data: Dict):
        """Synchronize a single tool's data to its AAS"""
        tool_id = tool_data['tool_id']
        
        # Check if data has changed
        current_state = {
            'current_process': tool_data.get('current_process'),
            'completion_percentage': tool_data.get('completion_percentage'),
            'status': tool_data.get('status'),
            'last_updated': str(tool_data.get('last_updated'))
        }
        
        if tool_id in self.last_sync_state and self.last_sync_state[tool_id] == current_state:
            logger.debug(f"No changes for {tool_id}, skipping sync")
            return
        
        # Update OperationalData submodel
        aas_id = f"https://wzb-berger.de/ids/aas/{tool_id}"
        submodel_id = "https://wzb-berger.de/ids/sm/OperationalData"
        
        self.basyx.update_submodel_property(
            aas_id, submodel_id, "CurrentProcess", tool_data.get('current_process', 'Unknown')
        )
        self.basyx.update_submodel_property(
            aas_id, submodel_id, "CompletionPercentage", tool_data.get('completion_percentage', 0)
        )
        self.basyx.update_submodel_property(
            aas_id, submodel_id, "Status", tool_data.get('status', 'Unknown')
        )
        self.basyx.update_submodel_property(
            aas_id, submodel_id, "LastUpdated", datetime.now().isoformat()
        )
        
        # Get current process operator
        if tool_data.get('processes'):
            current_processes = [p for p in tool_data['processes'] if p.get('status') == 'In Progress']
            if current_processes:
                operator = current_processes[0].get('operator', '')
                self.basyx.update_submodel_property(
                    aas_id, submodel_id, "CurrentOperator", operator
                )
        
        self.last_sync_state[tool_id] = current_state
        logger.info(f"Synced {tool_id}: {current_state['current_process']} ({current_state['completion_percentage']}%)")
    
    def run(self):
        """Main loop for continuous synchronization"""
        logger.info(f"Starting bridge service (poll interval: {self.poll_interval}s)")
        
        try:
            self.proleis.connect()
            
            while True:
                try:
                    # Fetch all tools
                    tools = self.proleis.get_all_tools()
                    logger.info(f"Fetched {len(tools)} tools from ProLeiS")
                    
                    # Sync each tool
                    for tool in tools:
                        # Get detailed data
                        tool_details = self.proleis.get_tool_details(tool['tool_id'])
                        if tool_details:
                            self.sync_tool_to_aas(tool_details)
                    
                    # Wait before next poll
                    time.sleep(self.poll_interval)
                    
                except KeyboardInterrupt:
                    logger.info("Received shutdown signal")
                    break
                except Exception as e:
                    logger.error(f"Error in sync loop: {e}")
                    time.sleep(self.poll_interval)
        
        finally:
            self.proleis.close()
            logger.info("Bridge service stopped")


if __name__ == "__main__":
    # Load configuration from environment
    db_config = {
        'host': os.getenv('POSTGRES_HOST', 'localhost'),
        'port': os.getenv('POSTGRES_PORT', '5432'),
        'database': os.getenv('POSTGRES_DB', 'proleis'),
        'user': os.getenv('POSTGRES_USER', 'proleis'),
        'password': os.getenv('POSTGRES_PASSWORD', 'proleis123')
    }
    
    basyx_server_url = os.getenv('BASYX_AAS_SERVER_URL', 'http://localhost:4001/aasServer')
    basyx_registry_url = os.getenv('BASYX_REGISTRY_URL', 'http://localhost:4000/registry')
    poll_interval = int(os.getenv('BRIDGE_POLL_INTERVAL_SECONDS', '10'))
    
    # Start bridge service
    bridge = BridgeService(db_config, basyx_server_url, basyx_registry_url, poll_interval)
    bridge.run()
