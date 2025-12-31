
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

# Database config
DB_HOST = os.getenv("MYSQL_HOST", "localhost")
DB_USER = os.getenv("MYSQL_USER", "tender_ease")
DB_PASSWORD = os.getenv("MYSQL_PASSWORD", "scraper-dashboard12@#!@#")
DB_NAME = os.getenv("MYSQL_DB", "tender_ease")

def create_table():
    try:
        conn = pymysql.connect(
            host=DB_HOST,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME
        )
        cursor = conn.cursor()
        
        # Create comparisons table
        create_sql = """
        CREATE TABLE IF NOT EXISTS comparisons (
            id VARCHAR(36) PRIMARY KEY,
            user_id VARCHAR(36) NOT NULL,
            title VARCHAR(255),
            vendors_data LONGTEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
        
        cursor.execute(create_sql)
        conn.commit()
        print("✅ Table 'comparisons' created successfully")
        
        cursor.close()
        conn.close()
        
    except Exception as e:
        print(f"❌ Error creating table: {e}")

if __name__ == "__main__":
    create_table()
