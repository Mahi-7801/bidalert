
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

config = {
    'host': os.getenv('MYSQL_HOST', 'localhost'),
    'port': int(os.getenv('MYSQL_PORT', 3306)),
    'user': os.getenv('MYSQL_USER', 'root'),
    'password': os.getenv('MYSQL_PASSWORD', 'scraper-dashboard12@#!'),
    'database': os.getenv('MYSQL_DATABASE', 'tender_ease'),
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor
}

def create_drafts_table():
    try:
        conn = pymysql.connect(**config)
        print("🔌 Connected to database")
        
        with conn.cursor() as cursor:
            # Create tender_drafts table
            sql = """
            CREATE TABLE IF NOT EXISTS tender_drafts (
                id VARCHAR(36) PRIMARY KEY,
                user_id VARCHAR(36) NOT NULL,
                project_title VARCHAR(255),
                tender_category VARCHAR(50),
                content LONGTEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
            """
            cursor.execute(sql)
            print("✅ Created/Verified table: tender_drafts")
            
        conn.commit()
        conn.close()
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    create_drafts_table()
