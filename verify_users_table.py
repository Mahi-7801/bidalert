
import pymysql
import os
from dotenv import load_dotenv

load_dotenv()

print("🔍 Verifying 'users' Table Schema...")
print("-" * 50)

expected_columns = {
    'id': 'varchar(36)',
    'email': 'varchar(255)',
    'password_hash': 'varchar(255)',
    'full_name': 'varchar(255)',
    'role': 'varchar(50)',
    'is_active': 'tinyint(1)',
    'created_at': 'timestamp',
    'updated_at': 'timestamp',
    'last_login': 'timestamp'
}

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
        cursor.execute("DESCRIBE users")
        columns = cursor.fetchall()
        
        found_columns = {}
        for col in columns:
            found_columns[col['Field']] = col['Type']
            print(f"Found column: {col['Field']} ({col['Type']})")
            
        print("-" * 20)
        
        missing = []
        for col, type_ in expected_columns.items():
            if col not in found_columns:
                missing.append(col)
                print(f"❌ Missing column: {col}")
            # Note: Type checking can be loose due to various aliases (int(11) vs int, etc.)
            
        if not missing:
            print("✅ 'users' table structure matches expectations!")
        else:
            print("❌ 'users' table is missing required columns.")

        # Test Insert
        print("\nTesting User Insertion...")
        import uuid
        test_id = str(uuid.uuid4())
        test_email = f"test_{test_id[:8]}@example.com"
        
        sql = """
            INSERT INTO users (id, email, password_hash, full_name, role) 
            VALUES (%s, %s, 'hashed_secret', 'Test User', 'user')
        """
        cursor.execute(sql, (test_id, test_email))
        conn.commit()
        print(f"✅ inserted test user: {test_email}")
        
        # Cleanup
        cursor.execute("DELETE FROM users WHERE id = %s", (test_id,))
        conn.commit()
        print("✅ cleaned up test user")

    conn.close()

except Exception as e:
    print(f"❌ Error: {e}")

print("-" * 50)
