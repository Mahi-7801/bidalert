"""
InsForge to MySQL Migration Script
Migrates all tables and data from InsForge to local MySQL database
"""

import pymysql
import json
from datetime import datetime
from typing import List, Dict, Any

# InsForge Configuration
INSFORGE_BASE_URL = "https://8hdey9g3.us-east.insforge.app"
INSFORGE_API_KEY = "ik_854cf9d7d6ffb42ad7ed073aef79866c"
INSFORGE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IjhoZGV5OWczIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzM3MzE4NTYsImV4cCI6MjA0OTMwNzg1Nn0.RQEKMQJdLqJiXLOOlqVUZZGZhOVKNfNYdvRXkwBJqvI"

# MySQL Configuration
MYSQL_CONFIG = {
    'host': 'localhost',
    'port': 3306,
    'user': 'scraper-dashboard',
    'password': 'scraper-dashboard12@#!@#',
    'database': 'scraper-dashboard',
    'charset': 'utf8mb4'
}

# Tables to migrate
TABLES = ['documents', 'document_analyses', 'evaluations', 'audit_logs']

def get_insforge_client():
    """Initialize InsForge client"""
    from supabase import create_client
    return create_client(INSFORGE_BASE_URL, INSFORGE_ANON_KEY)

def fetch_all_data(client, table_name: str) -> List[Dict]:
    """Fetch all data from InsForge table"""
    print(f"📥 Fetching data from {table_name}...")
    response = client.table(table_name).select("*").execute()
    print(f"   ✅ Fetched {len(response.data)} records")
    return response.data

def create_mysql_connection():
    """Create MySQL connection"""
    return pymysql.connect(**MYSQL_CONFIG)

def migrate_table(client, conn, table_name: str):
    """Migrate a single table"""
    print(f"\n{'='*60}")
    print(f"Migrating: {table_name}")
    print(f"{'='*60}")
    
    # Fetch data
    data = fetch_all_data(client, table_name)
    if not data:
        print(f"⚠️  No data in {table_name}, skipping...")
        return
    
    # Create table schema based on first record
    cursor = conn.cursor()
    
    # Drop existing table
    cursor.execute(f"DROP TABLE IF EXISTS `{table_name}`")
    
    # Create table
    columns = []
    for key, value in data[0].items():
        if isinstance(value, bool):
            col_type = "BOOLEAN"
        elif isinstance(value, int):
            col_type = "BIGINT"
        elif isinstance(value, float):
            col_type = "DOUBLE"
        elif isinstance(value, dict) or isinstance(value, list):
            col_type = "JSON"
        else:
            col_type = "TEXT"
        
        columns.append(f"`{key}` {col_type}")
    
    create_sql = f"CREATE TABLE `{table_name}` ({', '.join(columns)})"
    cursor.execute(create_sql)
    print(f"✅ Created table {table_name}")
    
    # Insert data
    for record in data:
        cols = list(record.keys())
        placeholders = ', '.join(['%s'] * len(cols))
        values = []
        
        for val in record.values():
            if isinstance(val, (dict, list)):
                values.append(json.dumps(val))
            else:
                values.append(val)
        
        insert_sql = f"INSERT INTO `{table_name}` ({', '.join([f'`{c}`' for c in cols])}) VALUES ({placeholders})"
        cursor.execute(insert_sql, values)
    
    conn.commit()
    print(f"✅ Inserted {len(data)} records into {table_name}")

def main():
    print("\n" + "="*60)
    print("🚀 InsForge to MySQL Migration")
    print("="*60)
    
    # Initialize clients
    insforge = get_insforge_client()
    mysql_conn = create_mysql_connection()
    
    try:
        # Migrate each table
        for table in TABLES:
            try:
                migrate_table(insforge, mysql_conn, table)
            except Exception as e:
                print(f"❌ Error migrating {table}: {e}")
                continue
        
        print("\n" + "="*60)
        print("✅ Migration Complete!")
        print("="*60)
        
    finally:
        mysql_conn.close()

if __name__ == "__main__":
    main()
