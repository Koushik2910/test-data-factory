import json
from groq import Groq
from config import GROQ_API_KEY, GROQ_MODEL

client = Groq(api_key=GROQ_API_KEY)

def generate_batch(prompt: str, rows: int, columns: list = None) -> list:
    column_instruction = ""
    if columns:
        column_instruction = f"Use EXACTLY these column names: {', '.join(columns)}"

    full_prompt = f"""You are a test data generator for QA engineers.

Generate exactly {rows} rows of realistic test data.
{column_instruction}

User request: {prompt}

Rules:
- Generate realistic, varied data — no repetition
- Use realistic names, emails, phone numbers, dates
- Mix different statuses, categories, and values
- For IDs: use UUID format or sequential numbers
- For dates: use YYYY-MM-DD format
- For emails: use realistic domains (gmail, yahoo, outlook)
- For phone: use realistic formats

Respond ONLY with a valid JSON array. No explanation, no markdown, no backticks.
Example: [{{"col1": "val1", "col2": "val2"}}]"""

    response = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[{"role": "user", "content": full_prompt}],
        temperature=0.8,
        max_tokens=8000
    )

    raw = response.choices[0].message.content.strip()

    if raw.startswith("```"):
        lines = raw.split("\n")
        raw = "\n".join(lines[1:-1])

    try:
        data = json.loads(raw)
        if isinstance(data, list):
            return data
        return []
    except json.JSONDecodeError:
        start = raw.find("[")
        end = raw.rfind("]") + 1
        if start != -1 and end > start:
            try:
                return json.loads(raw[start:end])
            except:
                return []
        return []


def generate_data(prompt: str, rows: int, columns: list = None) -> list:
    BATCH_SIZE = 15
    all_data = []

    if rows <= BATCH_SIZE:
        return generate_batch(prompt, rows, columns)

    # Generate in batches
    remaining = rows
    while remaining > 0:
        batch_rows = min(BATCH_SIZE, remaining)
        batch = generate_batch(prompt, batch_rows, columns)
        if not batch:
            break
        all_data.extend(batch)
        remaining -= batch_rows

    return all_data