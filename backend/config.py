import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
GROQ_MODEL = "llama-3.3-70b-versatile"

TEMPLATES = {
    "ecommerce": {
        "name": "E-Commerce Users",
        "prompt": "Generate realistic e-commerce user data with user_id, full_name, email, phone, city, country, total_orders, account_status",
        "columns": ["user_id", "full_name", "email", "phone", "city", "country", "total_orders", "account_status"]
    },
    "banking": {
        "name": "Banking Transactions",
        "prompt": "Generate realistic banking transaction data with transaction_id, account_number, account_holder, transaction_type, amount, currency, date, status",
        "columns": ["transaction_id", "account_number", "account_holder", "transaction_type", "amount", "currency", "date", "status"]
    },
    "hr": {
        "name": "HR Employees",
        "prompt": "Generate realistic HR employee data with employee_id, full_name, email, department, job_title, salary, joining_date, status",
        "columns": ["employee_id", "full_name", "email", "department", "job_title", "salary", "joining_date", "status"]
    },
    "healthcare": {
        "name": "Healthcare Patients",
        "prompt": "Generate realistic healthcare patient data with patient_id, full_name, age, gender, blood_group, diagnosis, doctor_name, admission_date",
        "columns": ["patient_id", "full_name", "age", "gender", "blood_group", "diagnosis", "doctor_name", "admission_date"]
    },
    "inventory": {
        "name": "Product Inventory",
        "prompt": "Generate realistic product inventory data with product_id, product_name, category, price, stock_quantity, supplier, sku, status",
        "columns": ["product_id", "product_name", "category", "price", "stock_quantity", "supplier", "sku", "status"]
    }
}