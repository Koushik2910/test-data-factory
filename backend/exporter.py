import json
import csv
import io
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter


def to_json(data: list) -> str:
    return json.dumps(data, indent=2, ensure_ascii=False)


def to_csv(data: list) -> str:
    if not data:
        return ""
    output = io.StringIO()
    writer = csv.DictWriter(output, fieldnames=data[0].keys())
    writer.writeheader()
    writer.writerows(data)
    return output.getvalue()


def to_sql(data: list, table_name: str = "test_data") -> str:
    if not data:
        return ""

    columns = list(data[0].keys())
    col_str = ", ".join(columns)
    lines = [f"-- Generated test data for table: {table_name}",
             f"-- Total rows: {len(data)}", ""]

    values_list = []
    for row in data:
        values = []
        for col in columns:
            val = row.get(col, "")
            if val is None:
                values.append("NULL")
            elif isinstance(val, (int, float)):
                values.append(str(val))
            else:
                escaped = str(val).replace("'", "''")
                values.append(f"'{escaped}'")
        values_list.append(f"  ({', '.join(values)})")

    insert = f"INSERT INTO {table_name} ({col_str})\nVALUES\n"
    insert += ",\n".join(values_list) + ";"
    lines.append(insert)
    return "\n".join(lines)


def to_excel(data: list, custom_columns: list = None) -> bytes:
    if not data:
        return b""

    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Test Data"

    # Header style
    header_fill = PatternFill(
        start_color="4F46E5",
        end_color="4F46E5",
        fill_type="solid"
    )
    header_font = Font(
        color="FFFFFF",
        bold=True,
        size=11
    )
    header_align = Alignment(
        horizontal="center",
        vertical="center"
    )

    # Determine columns
    if custom_columns:
        columns = custom_columns
    else:
        columns = list(data[0].keys()) if data else []

    # Write headers
    for col_idx, col_name in enumerate(columns, 1):
        cell = ws.cell(row=1, column=col_idx, value=col_name)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = header_align

    # Write data rows
    for row_idx, row in enumerate(data, 2):
        for col_idx, col_name in enumerate(columns, 1):
            value = row.get(col_name, "")
            cell = ws.cell(row=row_idx, column=col_idx, value=value)
            cell.alignment = Alignment(vertical="center")

            # Alternate row colors
            if row_idx % 2 == 0:
                cell.fill = PatternFill(
                    start_color="F0F0FF",
                    end_color="F0F0FF",
                    fill_type="solid"
                )

    # Auto-fit column widths
    for col_idx, col_name in enumerate(columns, 1):
        col_letter = get_column_letter(col_idx)
        max_width = len(str(col_name)) + 4
        for row in data:
            val = str(row.get(col_name, ""))
            if len(val) > max_width:
                max_width = len(val)
        ws.column_dimensions[col_letter].width = min(max_width + 2, 40)

    # Freeze header row
    ws.freeze_panes = "A2"

    # Set row height for header
    ws.row_dimensions[1].height = 25

    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    return output.read()