
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

def setup_bid_flow_table():
    config = {
        'host': os.getenv('MYSQL_HOST', 'localhost'),
        'port': int(os.getenv('MYSQL_PORT', 3306)),
        'user': os.getenv('MYSQL_USER', 'root'),
        'password': os.getenv('MYSQL_PASSWORD', 'scraper-dashboard12@#!'),
        'database': os.getenv('MYSQL_DATABASE', 'tender_ease'),
        'charset': 'utf8mb4',
        'cursorclass': pymysql.cursors.DictCursor
    }
    
    try:
        conn = pymysql.connect(**config)
        with conn.cursor() as cursor:
            # Read SQL file
            with open('setup_bid_flow.sql', 'r') as f:
                sql = f.read()
            
            # Execute SQL
            cursor.execute(sql)
            print("✅ Successfully created bid_evaluation_flows table")
            
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"❌ Error creating table: {e}")

if __name__ == "__main__":
    setup_bid_flow_table()
