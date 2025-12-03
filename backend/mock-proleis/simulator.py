#!/usr/bin/env python3
"""
Tool Status Simulator
Randomly updates tool statuses in the mock ProLeiS database to simulate live MES updates
"""

import os
import time
import random
import psycopg2
from datetime import datetime

# Database configuration
DB_CONFIG = {
    'host': os.getenv('POSTGRES_HOST', 'localhost'),
    'port': os.getenv('POSTGRES_PORT', '5432'),
    'database': os.getenv('POSTGRES_DB', 'proleis'),
    'user': os.getenv('POSTGRES_USER', 'proleis'),
    'password': os.getenv('POSTGRES_PASSWORD', 'proleis123')
}

# Manufacturing processes in order
PROCESSES = [
    'CAD Design',
    'Material Procurement',
    'Rough Milling',
    'Heat Treatment',
    'CNC Milling',
    'EDM Processing',
    'Polishing',
    'Assembly',
    'Quality Inspection',
    'T1 Sampling'
]

def connect_db():
    """Connect to PostgreSQL database"""
    return psycopg2.connect(**DB_CONFIG)

def get_active_tools(conn):
    """Get all tools that are in production"""
    with conn.cursor() as cursor:
        cursor.execute("""
            SELECT tool_id, current_process, completion_percentage
            FROM tools
            WHERE status = 'In Production'
        """)
        return cursor.fetchall()

def update_tool_progress(conn, tool_id, new_process, new_percentage):
    """Update tool progress in database"""
    with conn.cursor() as cursor:
        cursor.execute("""
            UPDATE tools
            SET current_process = %s,
                completion_percentage = %s,
                last_updated = CURRENT_TIMESTAMP
            WHERE tool_id = %s
        """, (new_process, new_percentage, tool_id))
        conn.commit()
        print(f"[{datetime.now().strftime('%H:%M:%S')}] Updated {tool_id}: {new_process} ({new_percentage}%)")

def simulate_progress(conn):
    """Simulate manufacturing progress for active tools"""
    tools = get_active_tools(conn)
    
    if not tools:
        print("No active tools to simulate")
        return
    
    # Pick a random tool to update
    tool_id, current_process, current_percentage = random.choice(tools)
    
    # Advance progress
    if current_percentage < 100:
        # Increase percentage by 5-15%
        new_percentage = min(100, current_percentage + random.randint(5, 15))
        
        # Check if we should move to next process
        current_idx = PROCESSES.index(current_process) if current_process in PROCESSES else 0
        
        if new_percentage >= 100 and current_idx < len(PROCESSES) - 1:
            # Move to next process
            new_process = PROCESSES[current_idx + 1]
            new_percentage = random.randint(10, 30)  # Start new process at 10-30%
        else:
            new_process = current_process
        
        update_tool_progress(conn, tool_id, new_process, new_percentage)

def main():
    """Main simulation loop"""
    print("Starting Tool Status Simulator...")
    print(f"Connecting to database: {DB_CONFIG['host']}:{DB_CONFIG['port']}/{DB_CONFIG['database']}")
    
    update_interval = int(os.getenv('SIMULATOR_UPDATE_INTERVAL_SECONDS', '30'))
    
    try:
        conn = connect_db()
        print(f"Connected! Simulating updates every {update_interval} seconds")
        print("Press Ctrl+C to stop\n")
        
        while True:
            try:
                simulate_progress(conn)
                time.sleep(update_interval)
            except KeyboardInterrupt:
                print("\nStopping simulator...")
                break
            except Exception as e:
                print(f"Error during simulation: {e}")
                time.sleep(update_interval)
    
    except Exception as e:
        print(f"Failed to connect to database: {e}")
        print("Make sure PostgreSQL is running and accessible")
    
    finally:
        if 'conn' in locals():
            conn.close()
            print("Database connection closed")

if __name__ == "__main__":
    main()
