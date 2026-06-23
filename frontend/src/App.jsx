import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

const SEVERITY_COLORS = {
  P1: { bg: "rgba(255,77,109,0.1)", border: "rgba(255,77,109,0.3)", text: "#ff4d6d" },
  P2: { bg: "rgba(255,107,53,0.1)", border: "rgba(255,107,53,0.3)", text: "#ff6b35" },
  P3: { bg: "rgba(255,209,102,0.1)", border: "rgba(255,209,102,0.3)", text: "#ffd166" },
  P4: { bg: "rgba(0,212,255,0.1)", border: "rgba(0,212,255,0.3)", text: "#00d4ff" },
};

const STATUS_COLORS = {
  Ongoing:      { color: "#ff4d6d" },
  Investigating:{ color: "#ffd166" },
  Resolved:     { color: "#00ff9d" },
};

export default function App() {
  const [logs, setLogs] = useState("");
  const [source, setSource] = useState("Azure Monitor");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("input"); // input | result

  async function loadSampleLogs() {
    const res = await fetch(`${API}/api/sample-logs`);
    const data = await res.json();
    setLogs(data.azure_monitor);
    setSource("Azure Monitor");
  }

  async function analyze() {
    if (!logs.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logs, source })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail);
      setResult(data);
      setStep("result");
    } catch (e) {
      setError(e.message || "Failed to analyze. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  const sev = result ? SEVERITY_COLORS[result.severity] || SEVERITY_COLORS.P3 : null;
  const sta = result ? STATUS_COLORS[result.status] || STATUS_COLORS.Investigating : null;

  return (
    <div style={{
      minHeight: "100vh",
      background: "#040810",
      color: "#e8f4ff",
      fontFamily: "'JetBrains Mono', monospace",
      backgroundImage: "linear-gradient(rgba(0,212,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,212,255,0.025) 1px,transparent 1px)",
      backgroundSize: "44px 44px"
    }}>

      {/* Header */}
      <div style={{
        background: "#080f1c",
        borderBottom: "1px solid #162038",
        padding: "16px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 44, height: 44,
            background: "linear-gradient(135deg,#ff4d6d,#ff6b35)",
            borderRadius: 12,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22,
            boxShadow: "0 0 20px rgba(255,77,109,0.3)"
          }}>🚨</div>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 18, fontWeight: 800 }}>
              AI Incident Summarizer
            </div>
            <div style={{ fontSize: 10, color: "#3d6480", letterSpacing: 2, textTransform: "uppercase" }}>
              Paste logs → Get instant incident report
            </div>
          </div>
        </div>
        <div style={{
          display: "flex", alignItems: "center", gap: 7,
          background: "rgba(0,255,157,0.07)",
          border: "1px solid rgba(0,255,157,0.2)",
          borderRadius: 100, padding: "6px 14px",
          fontSize: 10, color: "#00ff9d", letterSpacing: 1.5
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#00ff9d" }}></div>
          POWERED BY AZURE OPENAI
        </div>
      </div>

      <div style={{ padding: "28px 32px" }}>

        {step === "input" && (
          <div style={{ maxWidth: 800, margin: "0 auto" }}>

            {/* Source selector */}
            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
              {["Azure Monitor", "Grafana Alerts", "PagerDuty", "Custom Logs"].map(s => (
                <button key={s} onClick={() => setSource(s)} style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border: source === s ? "1px solid rgba(0,212,255,0.4)" : "1px solid #162038",
                  background: source === s ? "rgba(0,212,255,0.1)" : "#080f1c",
                  color: source === s ? "#00d4ff" : "#3d6480",
                  fontSize: 11, cursor: "pointer",
                  fontFamily: "'JetBrains Mono',monospace"
                }}>{s}</button>
              ))}
            </div>

            {/* Log input */}
            <div style={{
              background: "#080f1c",
              border: "1px solid #162038",
              borderRadius: 14,
              padding: 20,
              marginBottom: 16,
              position: "relative"
            }}>
              <div style={{
                fontSize: 9, color: "#3d6480", letterSpacing: 2,
                textTransform: "uppercase", marginBottom: 10
              }}>
                Paste your {source} logs here
              </div>
              <textarea
                value={logs}
                onChange={e => setLogs(e.target.value)}
                placeholder={`[2025-06-10 02:14:33] CRITICAL: CPU utilization reached 98%\n[2025-06-10 02:14:45] ERROR: Pod CrashLoopBackOff\n[2025-06-10 02:15:01] WARNING: DB connection pool exhausted\n...`}
                style={{
                  width: "100%", minHeight: 220,
                  background: "#020810",
                  border: "1px solid #0d2035",
                  borderRadius: 8,
                  color: "#00ff9d",
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: 11, lineHeight: 1.8,
                  padding: 14,
                  resize: "vertical",
                  outline: "none"
                }}
              />
            </div>

            {error && (
              <div style={{
                background: "rgba(255,77,109,0.08)",
                border: "1px solid rgba(255,77,109,0.2)",
                borderRadius: 8, padding: 12,
                fontSize: 11, color: "#ff4d6d", marginBottom: 14
              }}>{error}</div>
            )}

            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={analyze} disabled={loading || !logs.trim()} style={{
                background: loading ? "#162038" : "linear-gradient(135deg,#ff4d6d,#ff6b35)",
                border: "none", borderRadius: 10,
                padding: "12px 28px",
                color: "#fff", fontSize: 13, fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "'JetBrains Mono',monospace",
                boxShadow: loading ? "none" : "0 0 20px rgba(255,77,109,0.3)"
              }}>
                {loading ? "🤖 Analyzing..." : "🚨 Analyze Incident"}
              </button>
              <button onClick={loadSampleLogs} style={{
                background: "transparent",
                border: "1px solid #162038",
                borderRadius: 10, padding: "12px 20px",
                color: "#3d6480", fontSize: 12,
                cursor: "pointer",
                fontFamily: "'JetBrains Mono',monospace"
              }}>
                Load Sample Logs
              </button>
            </div>

          </div>
        )}

        {step === "result" && result && (
          <div>
            {/* Back button */}
            <button onClick={() => { setStep("input"); setResult(null); }} style={{
              background: "transparent", border: "1px solid #162038",
              borderRadius: 8, padding: "7px 14px",
              color: "#3d6480", fontSize: 11, cursor: "pointer",
              marginBottom: 20, fontFamily: "'JetBrains Mono',monospace"
            }}>← Analyze New Incident</button>

            {/* Incident header card */}
            <div style={{
              background: "#080f1c",
              border: `1px solid ${sev.border}`,
              borderRadius: 16, padding: 24,
              marginBottom: 16,
              boxShadow: `0 0 30px ${sev.bg}`
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <span style={{
                      background: sev.bg, border: `1px solid ${sev.border}`,
                      color: sev.text, fontSize: 10, padding: "3px 10px",
                      borderRadius: 100, letterSpacing: 1.5, fontWeight: 700
                    }}>{result.severity}</span>
                    <span style={{
                      fontSize: 10, padding: "3px 10px", borderRadius: 100,
                      background: "rgba(0,255,157,0.08)",
                      border: "1px solid rgba(0,255,157,0.2)",
                      color: sta.color, letterSpacing: 1
                    }}>{result.status}</span>
                  </div>
                  <div style={{
                    fontFamily: "'Syne',sans-serif",
                    fontSize: 22, fontWeight: 800, marginBottom: 10
                  }}>{result.title}</div>
                  <div style={{ fontSize: 12, color: "#94A3B8", lineHeight: 1.7 }}>
                    {result.summary}
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0, marginLeft: 20 }}>
                  <div style={{ fontSize: 9, color: "#3d6480", letterSpacing: 1.5, marginBottom: 4 }}>GENERATED AT</div>
                  <div style={{ fontSize: 11, color: "#e8f4ff" }}>{result.generated_at}</div>
                  <div style={{ fontSize: 9, color: "#3d6480", marginTop: 6 }}>{result.raw_logs_length} chars analyzed</div>
                </div>
              </div>
            </div>

            {/* 3 col row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 14 }}>

              {/* Root cause */}
              <div style={{ background: "#080f1c", border: "1px solid #162038", borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 9, color: "#3d6480", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>🔍 Root Cause</div>
                <div style={{ fontSize: 12, color: "#e8f4ff", lineHeight: 1.7 }}>{result.root_cause}</div>
              </div>

              {/* Impact */}
              <div style={{ background: "#080f1c", border: "1px solid #162038", borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 9, color: "#3d6480", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>💥 Impact</div>
                <div style={{ fontSize: 12, color: "#e8f4ff", lineHeight: 1.7 }}>{result.impact}</div>
              </div>

              {/* Affected services */}
              <div style={{ background: "#080f1c", border: "1px solid #162038", borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 9, color: "#3d6480", letterSpacing: 2, textTransform: "uppercase", marginBottom: 10 }}>☁️ Affected Services</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {result.affected_services.map((s, i) => (
                    <span key={i} style={{
                      background: "rgba(255,77,109,0.08)",
                      border: "1px solid rgba(255,77,109,0.2)",
                      color: "#ff4d6d", fontSize: 10,
                      padding: "3px 10px", borderRadius: 100
                    }}>{s}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Timeline + Next steps */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>

              {/* Timeline */}
              <div style={{ background: "#080f1c", border: "1px solid #162038", borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 9, color: "#3d6480", letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>⏱ Incident Timeline</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                  {result.timeline.map((t, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, position: "relative", paddingBottom: 14 }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: i === 0 ? "#ff4d6d" : i === result.timeline.length - 1 ? "#00ff9d" : "#ffd166", marginTop: 2 }}></div>
                        {i < result.timeline.length - 1 && <div style={{ width: 1, flex: 1, background: "#162038", marginTop: 4 }}></div>}
                      </div>
                      <div>
                        <div style={{ fontSize: 10, color: "#00d4ff", marginBottom: 2 }}>{t.time}</div>
                        <div style={{ fontSize: 11, color: "#e8f4ff", lineHeight: 1.5 }}>{t.event}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Next steps */}
              <div style={{ background: "#080f1c", border: "1px solid #162038", borderRadius: 14, padding: 18 }}>
                <div style={{ fontSize: 9, color: "#3d6480", letterSpacing: 2, textTransform: "uppercase", marginBottom: 14 }}>✅ Next Steps</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {result.next_steps.map((s, i) => (
                    <div key={i} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                      <div style={{
                        width: 22, height: 22, borderRadius: 6,
                        background: "rgba(0,255,157,0.1)",
                        border: "1px solid rgba(0,255,157,0.2)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 10, color: "#00ff9d", flexShrink: 0, fontWeight: 700
                      }}>{i + 1}</div>
                      <div style={{ fontSize: 12, color: "#e8f4ff", lineHeight: 1.6 }}>{s}</div>
                    </div>
                  ))}
                </div>

                {/* Tags */}
                <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid #162038" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {result.tags.map((t, i) => (
                      <span key={i} style={{
                        background: "#0c1628", border: "1px solid #162038",
                        color: "#3d6480", fontSize: 9, padding: "2px 8px", borderRadius: 100,
                        letterSpacing: 1
                      }}>#{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
