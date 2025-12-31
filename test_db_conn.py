
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

config = {
    'host': os.getenv('MYSQL_HOST', 'localhost'),
    'port': int(os.getenv('MYSQL_PORT', 3306)),
    'user': os.getenv('MYSQL_USER', 'tender'),
    'password': os.getenv('MYSQL_PASSWORD', 'scraper-dashboard12@#!'),
    'database': os.getenv('MYSQL_DATABASE', 'tender_ease'),
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor
}

print(f"Testing connection with config: {config}")

try:
    conn = pymysql.connect(**config)
    print("✅ Successfully connected to the database!")
    conn.close()
except Exception as e:
    print(f"❌ Connection failed: {e}")
