# Test Data Factory

> AI-powered test data generator — generate realistic test data in JSON, CSV, Excel and SQL formats

## What It Does
- Describe your data in plain English — AI generates it instantly
- Pre-built templates for E-Commerce, Banking, HR, Healthcare, Inventory
- Locale-aware data — Indian, US, UK, German names and addresses
- Export in 4 formats: JSON, CSV, Excel, SQL
- Excel export with configurable columns — add/remove/rename
- Copy JSON directly to clipboard
- Regenerate with one click
- Supports up to 500 rows

## Tech Stack
| Layer | Tool |
|---|---|
| AI Generation | Groq — Llama 3.3 70B (free) |
| Backend | Python FastAPI |
| Excel Export | openpyxl |
| Frontend | React + Vite |

## How It Works
```
You describe your data in plain English
        ↓
Groq AI generates realistic rows
        ↓
Preview first 5 rows in the UI
        ↓
Download in JSON, CSV, Excel or SQL
```

## Project Structure
```
test-data-factory/
├── backend/
│   ├── main.py          # FastAPI routes
│   ├── generator.py     # Groq AI data generation
│   ├── exporter.py      # JSON/CSV/Excel/SQL export
│   └── config.py        # Templates and settings
├── frontend/
│   └── src/App.jsx      # React UI
└── .env                 # GROQ_API_KEY
```

## Setup

### Backend
```bash
python -m venv venv
venv\Scripts\activate
pip install fastapi uvicorn python-dotenv groq openpyxl python-multipart
```

Create `backend/.env`:
```
GROQ_API_KEY=your_groq_key_here
```

```bash
cd backend
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

## Usage
1. Select a template from the sidebar or type a custom prompt
2. Choose number of rows and locale
3. Click **Generate Data**
4. Preview first 5 rows in the table
5. Download in your preferred format

## Export Formats
| Format | Use Case |
|---|---|
| JSON | API testing, Postman collections |
| CSV | Excel, Google Sheets, any tool |
| Excel | Configurable columns, formatted headers |
| SQL | Direct database INSERT statements |

## Templates
- **E-Commerce Users** — user_id, name, email, phone, city, orders, status
- **Banking Transactions** — transaction_id, account, amount, currency, date, status
- **HR Employees** — employee_id, name, email, department, salary, joining_date
- **Healthcare Patients** — patient_id, name, age, gender, blood_group, doctor
- **Product Inventory** — product_id, name, category, SKU, price, stock

## Author
**Koushik** — Senior QA Engineer
- GitHub: [Koushik2910](https://github.com/Koushik2910)
- LinkedIn: [linkedin.com/in/saikoushikgattu](https://www.linkedin.com/in/saikoushikgattu)
