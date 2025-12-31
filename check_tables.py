
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

print("🔍 Checking Database Tables...")
print("-" * 50)

try:
    conn = pymysql.connect(
        host=os.getenv('MYSQL_HOST'),
        user=os.getenv('MYSQL_USER'),
        password=os.getenv('MYSQL_PASSWORD'),
        database=os.getenv('MYSQL_DATABASE'),
        charset='utf8mb4',
        cursorclass=pymysql.cursors.DictCursor
    )
    
    with conn.cursor() as cursor:
        cursor.execute("SHOW TABLES")
        tables = cursor.fetchall()
        
        if not tables:
            print("❌ No tables found in the database.")
        else:
            print(f"✅ Found {len(tables)} tables:")
            for table in tables:
                print(f"  - {list(table.values())[0]}")
                
            # Optional: detailed schema for critical tables
            print("\n📋 Table Schemas:")
            for table in tables:
                table_name = list(table.values())[0]
                print(f"\nTraining Table: {table_name}")
                cursor.execute(f"DESCRIBE {table_name}")
                columns = cursor.fetchall()
                for col in columns:
                    print(f"  - {col['Field']} ({col['Type']})")

    conn.close()

except Exception as e:
    print(f"❌ Error: {e}")

print("-" * 50)
