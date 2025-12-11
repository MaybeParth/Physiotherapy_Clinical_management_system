import sqlite3

conn = sqlite3.connect('clinic.db')
cursor = conn.cursor()

try:
    cursor.execute("ALTER TABLE doctors ADD COLUMN signature_file_path VARCHAR")
    conn.commit()
    print("Column added successfully")
except Exception as e:
    print(f"Error (maybe column exists): {e}")

conn.close()
