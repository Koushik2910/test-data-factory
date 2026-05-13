import { useState } from "react";
import axios from "axios";

const API = "http://localhost:8000";

const TEMPLATES = [
  { id: "ecommerce", name: "E-Commerce Users", icon: "🛒", desc: "Users, orders, accounts", color: "#7c6af7" },
  { id: "banking", name: "Banking Transactions", icon: "🏦", desc: "Transactions, accounts", color: "#06b6d4" },
  { id: "hr", name: "HR Employees", icon: "👥", desc: "Employees, departments", color: "#10b981" },
  { id: "healthcare", name: "Healthcare Patients", icon: "🏥", desc: "Patients, doctors", color: "#f59e0b" },
  { id: "inventory", name: "Product Inventory", icon: "📦", desc: "Products, stock, SKUs", color: "#ec4899" },
];

const TEMPLATE_PROMPTS = {
  ecommerce: "Generate realistic e-commerce users with Indian names, email, phone, city, total_orders, account_status",
  banking: "Generate realistic banking transactions with account_number, account_holder, transaction_type, amount, currency, date, status",
  hr: "Generate realistic HR employees with full_name, email, department, job_title, salary, joining_date, status",
  healthcare: "Generate realistic healthcare patients with full_name, age, gender, blood_group, diagnosis, doctor_name, admission_date",
  inventory: "Generate realistic product inventory with product_name, category, price, stock_quantity, supplier, sku, status",
};

const EXPORTS = [
  { fmt: "json", label: "JSON", icon: "{ }", desc: "API & REST testing", color: "#f59e0b", bg: "rgba(245,158,11,0.1)", border: "rgba(245,158,11,0.3)" },
  { fmt: "csv", label: "CSV", icon: "⊞", desc: "Spreadsheet import", color: "#10b981", bg: "rgba(16,185,129,0.1)", border: "rgba(16,185,129,0.3)" },
  { fmt: "excel", label: "Excel", icon: "📊", desc: "Configurable columns", color: "#06b6d4", bg: "rgba(6,182,212,0.1)", border: "rgba(6,182,212,0.3)" },
  { fmt: "sql", label: "SQL", icon: "🗄", desc: "Database inserts", color: "#ec4899", bg: "rgba(236,72,153,0.1)", border: "rgba(236,72,153,0.3)" },
];

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [rows, setRows] = useState(10);
  const [locale, setLocale] = useState("India");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [customColumns, setCustomColumns] = useState([]);
  const [newColumn, setNewColumn] = useState("");
  const [tableName, setTableName] = useState("test_data");
  const [exporting, setExporting] = useState("");
  const [copied, setCopied] = useState(false);
  const [focused, setFocused] = useState(false);

  const selectTemplate = (tpl) => { setActiveTemplate(tpl.id); setPrompt(TEMPLATE_PROMPTS[tpl.id]); setError(""); };

  const generate = async () => {
    if (!prompt.trim()) { setError("Please enter a prompt or select a template"); return; }
    setLoading(true); setError(""); setResult(null);
    try {
      const finalPrompt = `${prompt}. Use ${locale} locale for names, addresses, phone numbers.`;
      const res = await axios.post(`${API}/generate`, { prompt: finalPrompt, rows: parseInt(rows), columns: customColumns.length > 0 ? customColumns : null });
      setResult(res.data);
    } catch (e) { setError(e.response?.data?.detail || "Generation failed — try reducing rows or simplifying your prompt"); }
    setLoading(false);
  };

  const exportData = async (format) => {
    if (!result?.data) return;
    setExporting(format);
    try {
      const res = await axios.post(`${API}/export`, { data: result.data, format, table_name: tableName, custom_columns: format === "excel" && customColumns.length > 0 ? customColumns : null }, { responseType: "blob" });
      const ext = { json: "json", csv: "csv", sql: "sql", excel: "xlsx" }[format];
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a"); a.href = url; a.download = `test_data.${ext}`; a.click();
      window.URL.revokeObjectURL(url);
    } catch (e) { setError("Export failed — try again"); }
    setExporting("");
  };

  const copyJSON = () => { navigator.clipboard.writeText(JSON.stringify(result.data, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const addColumn = () => { if (newColumn.trim() && !customColumns.includes(newColumn.trim())) { setCustomColumns([...customColumns, newColumn.trim()]); setNewColumn(""); } };
  const removeColumn = (col) => setCustomColumns(customColumns.filter(c => c !== col));

  const s = {
    page: { fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", background: "#0B1120", minHeight: "100vh", color: "#e2e8f0", position: "relative", overflow: "hidden" },
    blob1: { position: "fixed", top: "-200px", left: "-200px", width: "600px", height: "600px", borderRadius: "50%", background: "radial-gradient(circle, rgba(124,106,247,0.12) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 },
    blob2: { position: "fixed", bottom: "-200px", right: "-100px", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)", pointerEvents: "none", zIndex: 0 },
    header: { position: "relative", zIndex: 10, borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(11,17,32,0.8)", backdropFilter: "blur(20px)", padding: "0 32px", display: "flex", alignItems: "center", height: "64px", justifyContent: "space-between" },
    logoIcon: { width: "32px", height: "32px", borderRadius: "8px", background: "linear-gradient(135deg, #7c6af7, #06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" },
    logoText: { fontSize: "16px", fontWeight: "600", background: "linear-gradient(135deg, #a78bfa, #67e8f9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
    badge: { padding: "4px 12px", borderRadius: "99px", background: "rgba(124,106,247,0.15)", border: "1px solid rgba(124,106,247,0.3)", fontSize: "12px", color: "#a78bfa", fontWeight: "500" },
    statBadge: { padding: "5px 14px", borderRadius: "99px", background: "rgba(16,185,129,0.12)", border: "1px solid rgba(16,185,129,0.25)", fontSize: "12px", color: "#34d399", fontWeight: "500" },
    layout: { position: "relative", zIndex: 10, display: "grid", gridTemplateColumns: "280px 1fr", minHeight: "calc(100vh - 64px)" },
    sidebar: { borderRight: "1px solid rgba(255,255,255,0.06)", padding: "24px 16px", display: "flex", flexDirection: "column", gap: "6px", background: "rgba(255,255,255,0.01)", overflowY: "auto" },
    sideSection: { fontSize: "10px", fontWeight: "600", color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "0.1em", padding: "8px 12px 4px" },
    divider: { height: "1px", background: "rgba(255,255,255,0.06)", margin: "10px 8px" },
    card: { background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "16px", padding: "24px", backdropFilter: "blur(10px)" },
    cardTitle: { fontSize: "11px", fontWeight: "600", color: "rgba(255,255,255,0.35)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "16px", display: "flex", alignItems: "center", gap: "6px" },
    main: { padding: "28px 32px", display: "flex", flexDirection: "column", gap: "20px", overflowY: "auto" },
  };

  return (
    <div style={s.page}>
      <div style={s.blob1} />
      <div style={s.blob2} />

      <header style={s.header}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={s.logoIcon}>🏭</div>
          <span style={s.logoText}>Test Data Factory</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {result && <div style={s.statBadge}>✓ {result.rows_generated} rows · {result.columns?.length} cols</div>}
          <div style={s.badge}>AI Powered</div>
        </div>
      </header>

      <div style={s.layout}>

        <aside style={s.sidebar}>
          <div style={s.sideSection}>Templates</div>
          {TEMPLATES.map(tpl => {
            const active = activeTemplate === tpl.id;
            return (
              <div key={tpl.id} onClick={() => selectTemplate(tpl)} style={{ padding: "10px 12px", borderRadius: "10px", cursor: "pointer", border: `1px solid ${active ? tpl.color + "40" : "rgba(255,255,255,0.05)"}`, background: active ? tpl.color + "12" : "transparent", display: "flex", alignItems: "center", gap: "10px", transition: "all 0.2s ease" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: tpl.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", flexShrink: 0 }}>{tpl.icon}</div>
                <div>
                  <div style={{ fontSize: "13px", fontWeight: active ? "600" : "400", color: active ? "#e2e8f0" : "#94a3b8" }}>{tpl.name}</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", marginTop: "1px" }}>{tpl.desc}</div>
                </div>
              </div>
            );
          })}

          <div style={s.divider} />
          <div style={s.sideSection}>Excel Columns</div>
          <div style={{ padding: "4px 8px", display: "flex", flexDirection: "column", gap: "10px" }}>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", lineHeight: "1.5" }}>Configure columns for Excel export. Leave empty to include all.</div>
            {customColumns.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                {customColumns.map((col, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "5px", padding: "4px 8px 4px 10px", borderRadius: "99px", background: "rgba(124,106,247,0.15)", border: "1px solid rgba(124,106,247,0.25)", fontSize: "11px", color: "#c4b5fd" }}>
                    {col} <span onClick={() => removeColumn(col)} style={{ cursor: "pointer", color: "rgba(255,255,255,0.3)", fontSize: "13px" }}>×</span>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: "flex", gap: "6px" }}>
              <input value={newColumn} onChange={(e) => setNewColumn(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addColumn()} placeholder="column_name"
                style={{ flex: 1, padding: "8px 10px", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", fontSize: "12px", fontFamily: "monospace", color: "#e2e8f0", background: "rgba(255,255,255,0.04)", outline: "none" }} />
              <button onClick={addColumn} style={{ padding: "8px 14px", background: "linear-gradient(135deg, #7c6af7, #6366f1)", color: "white", border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "12px", fontWeight: "600" }}>Add</button>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              {result && <button onClick={() => setCustomColumns(result.columns)} style={{ fontSize: "11px", color: "#a78bfa", background: "none", border: "none", cursor: "pointer", padding: 0 }}>Import from data</button>}
              {customColumns.length > 0 && <button onClick={() => setCustomColumns([])} style={{ fontSize: "11px", color: "rgba(239,68,68,0.6)", background: "none", border: "none", cursor: "pointer", padding: 0, marginLeft: "auto" }}>Clear all</button>}
            </div>
          </div>

          <div style={s.divider} />
          <div style={s.sideSection}>SQL Settings</div>
          <div style={{ padding: "4px 8px" }}>
            <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", marginBottom: "8px" }}>Table name</div>
            <input value={tableName} onChange={(e) => setTableName(e.target.value)} style={{ width: "100%", padding: "8px 10px", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", fontSize: "12px", fontFamily: "monospace", color: "#e2e8f0", background: "rgba(255,255,255,0.04)", outline: "none", boxSizing: "border-box" }} />
          </div>
        </aside>

        <main style={s.main}>
          <div style={s.card}>
            <div style={s.cardTitle}><span>✦</span> Describe your test data</div>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              placeholder="e.g. Generate 50 e-commerce users with Indian names, Gmail addresses, realistic phone numbers, city, total_orders between 1-100, account_status as active or inactive..."
              style={{ width: "100%", minHeight: "100px", padding: "14px 16px", border: `1px solid ${focused ? "rgba(124,106,247,0.5)" : "rgba(255,255,255,0.08)"}`, borderRadius: "12px", fontSize: "14px", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit", color: "#e2e8f0", background: "rgba(255,255,255,0.04)", outline: "none", lineHeight: "1.6", boxShadow: focused ? "0 0 0 3px rgba(124,106,247,0.1)" : "none", transition: "all 0.2s ease" }} />

            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "16px", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <label style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>Rows</label>
                <input type="number" value={rows} onChange={(e) => setRows(e.target.value)} min="1" max="500"
                  style={{ width: "72px", padding: "8px 10px", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", fontSize: "13px", color: "#e2e8f0", background: "rgba(255,255,255,0.05)", outline: "none" }} />
                <span style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)" }}>max 500</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <label style={{ fontSize: "12px", color: "rgba(255,255,255,0.4)" }}>Locale</label>
                <select value={locale} onChange={(e) => setLocale(e.target.value)}
                  style={{ padding: "8px 10px", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "8px", fontSize: "13px", color: "#e2e8f0", background: "#1a2236", outline: "none" }}>
                  <option value="India">🇮🇳 India</option>
                  <option value="USA">🇺🇸 USA</option>
                  <option value="UK">🇬🇧 UK</option>
                  <option value="Germany">🇩🇪 Germany</option>
                  <option value="Australia">🇦🇺 Australia</option>
                  <option value="Canada">🇨🇦 Canada</option>
                </select>
              </div>
              <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
                {result && <button onClick={generate} disabled={loading} style={{ padding: "10px 16px", background: "rgba(124,106,247,0.1)", color: "#a78bfa", border: "1px solid rgba(124,106,247,0.2)", borderRadius: "10px", cursor: "pointer", fontSize: "13px", fontWeight: "500" }}>↺ Regenerate</button>}
                <button onClick={generate} disabled={loading} style={{ padding: "10px 24px", background: loading ? "rgba(124,106,247,0.4)" : "linear-gradient(135deg, #7c6af7, #6366f1)", color: "white", border: "none", borderRadius: "10px", cursor: loading ? "not-allowed" : "pointer", fontSize: "14px", fontWeight: "600", boxShadow: loading ? "none" : "0 4px 20px rgba(124,106,247,0.3)", transition: "all 0.2s" }}>
                  {loading ? "⏳ Generating..." : "✦ Generate Data"}
                </button>
              </div>
            </div>

            {error && <div style={{ marginTop: "14px", padding: "12px 16px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: "10px", color: "#fca5a5", fontSize: "13px" }}>⚠ {error}</div>}
          </div>

          {loading && (
            <div style={{ ...s.card, textAlign: "center", padding: "56px 24px" }}>
              <div style={{ fontSize: "36px", marginBottom: "16px", opacity: 0.7 }}>✦</div>
              <div style={{ fontSize: "16px", fontWeight: "600", color: "#a78bfa", marginBottom: "8px" }}>AI is generating your data</div>
              <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)" }}>Large datasets may take 15–30 seconds</div>
            </div>
          )}

          {!result && !loading && (
            <div style={{ ...s.card, textAlign: "center", padding: "64px 24px", border: "1px dashed rgba(255,255,255,0.07)" }}>
              <div style={{ fontSize: "36px", marginBottom: "16px", opacity: 0.4 }}>🏭</div>
              <div style={{ fontSize: "15px", fontWeight: "500", color: "rgba(255,255,255,0.4)", marginBottom: "8px" }}>Ready to generate test data</div>
              <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.2)" }}>Pick a template from the sidebar or describe your data above</div>
            </div>
          )}

          {result && (
            <>
              <div style={s.card}>
                <div style={s.cardTitle}>↓ Export {result.rows_generated} rows</div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {EXPORTS.map(e => (
                    <button key={e.fmt} onClick={() => exportData(e.fmt)} disabled={exporting === e.fmt}
                      style={{ flex: "1", minWidth: "120px", padding: "14px 16px", background: e.bg, border: `1px solid ${e.border}`, borderRadius: "12px", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "12px" }}>
                      <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: e.color + "25", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", flexShrink: 0 }}>{e.icon}</div>
                      <div style={{ textAlign: "left" }}>
                        <div style={{ fontSize: "13px", fontWeight: "600", color: e.color }}>{exporting === e.fmt ? "Exporting..." : e.label}</div>
                        <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "2px" }}>{e.desc}</div>
                      </div>
                    </button>
                  ))}
                  <button onClick={copyJSON} style={{ flex: "1", minWidth: "120px", padding: "14px 16px", background: copied ? "rgba(16,185,129,0.1)" : "rgba(255,255,255,0.04)", border: `1px solid ${copied ? "rgba(16,185,129,0.3)" : "rgba(255,255,255,0.08)"}`, borderRadius: "12px", cursor: "pointer", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ width: "36px", height: "36px", borderRadius: "8px", background: copied ? "rgba(16,185,129,0.2)" : "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", flexShrink: 0 }}>{copied ? "✓" : "⎘"}</div>
                    <div style={{ textAlign: "left" }}>
                      <div style={{ fontSize: "13px", fontWeight: "600", color: copied ? "#10b981" : "#94a3b8" }}>{copied ? "Copied!" : "Copy JSON"}</div>
                      <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.3)", marginTop: "2px" }}>To clipboard</div>
                    </div>
                  </button>
                </div>
                {customColumns.length > 0 && (
                  <div style={{ marginTop: "12px", fontSize: "12px", color: "#a78bfa", padding: "8px 12px", background: "rgba(124,106,247,0.08)", borderRadius: "8px", border: "1px solid rgba(124,106,247,0.15)" }}>
                    ✦ Excel will use {customColumns.length} custom column{customColumns.length > 1 ? "s" : ""}: {customColumns.join(", ")}
                  </div>
                )}
              </div>

              <div style={s.card}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
                  <div style={s.cardTitle}>⊞ Preview — first 5 of {result.rows_generated} rows</div>
                  <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.25)", padding: "3px 10px", background: "rgba(255,255,255,0.04)", borderRadius: "6px" }}>{result.columns?.length} columns</div>
                </div>
                <div style={{ overflowX: "auto", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.06)" }}>
                  <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: "13px" }}>
                    <thead>
                      <tr>
                        {result.columns?.map((col, i) => (
                          <th key={i} style={{ padding: "11px 16px", background: "rgba(255,255,255,0.04)", color: "rgba(255,255,255,0.45)", fontWeight: "500", textAlign: "left", whiteSpace: "nowrap", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {result.preview?.map((row, ri) => (
                        <tr key={ri}>
                          {result.columns?.map((col, ci) => (
                            <td key={ci} style={{ padding: "11px 16px", color: "#cbd5e1", borderBottom: "1px solid rgba(255,255,255,0.04)", background: ri % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent", whiteSpace: "nowrap" }}>
                              {String(row[col] ?? "—")}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {result.rows_generated > 5 && (
                  <div style={{ textAlign: "center", padding: "14px 0 4px", fontSize: "12px", color: "rgba(255,255,255,0.2)" }}>
                    + {result.rows_generated - 5} more rows in downloaded file
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}