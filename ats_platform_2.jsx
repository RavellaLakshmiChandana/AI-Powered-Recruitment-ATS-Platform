import { useState, useCallback, useRef } from "react";

const COLORS = {
  sidebar: "#0f1117",
  sidebarActive: "#1e2235",
  accent: "#6C63FF",
  accentLight: "#8B85FF",
  teal: "#1D9E75",
  amber: "#BA7517",
  coral: "#D85A30",
  pink: "#D4537E",
  blue: "#378ADD",
  green: "#639922",
};

const JOBS = [
  { id: 1, title: "Senior Frontend Engineer", dept: "Engineering", loc: "Remote", applicants: 47, skills: ["React", "TypeScript", "GraphQL", "CSS", "Redux"], status: "active", posted: "May 1" },
  { id: 2, title: "ML Engineer", dept: "AI Research", loc: "Hyderabad", applicants: 31, skills: ["Python", "PyTorch", "NLP", "MLOps", "Docker"], status: "active", posted: "May 5" },
  { id: 3, title: "Product Designer", dept: "Design", loc: "Bangalore", applicants: 28, skills: ["Figma", "UX Research", "Prototyping", "Design Systems"], status: "active", posted: "May 8" },
  { id: 4, title: "Backend Engineer", dept: "Engineering", loc: "Remote", applicants: 52, skills: ["Python", "FastAPI", "PostgreSQL", "Redis", "AWS"], status: "paused", posted: "Apr 20" },
];

const INIT_CANDIDATES = [
  { id: 1, name: "Arjun Mehta", role: "Senior Frontend Engineer", jobId: 1, stage: "Interview", score: 92, skills: ["React", "TypeScript", "GraphQL", "Webpack", "CSS"], exp: "6 years", email: "arjun@email.com", avatar: "AM", avatarColor: "#6C63FF", scheduled: "May 19, 2:00 PM" },
  { id: 2, name: "Priya Sharma", role: "Senior Frontend Engineer", jobId: 1, stage: "Screening", score: 87, skills: ["React", "Vue", "TypeScript", "CSS", "REST API"], exp: "4 years", email: "priya@email.com", avatar: "PS", avatarColor: "#1D9E75", scheduled: null },
  { id: 3, name: "Rahul Nair", role: "ML Engineer", jobId: 2, stage: "Applied", score: 79, skills: ["Python", "TensorFlow", "NLP", "Scikit-learn"], exp: "3 years", email: "rahul@email.com", avatar: "RN", avatarColor: "#D85A30", scheduled: null },
  { id: 4, name: "Sneha Iyer", role: "ML Engineer", jobId: 2, stage: "Offer", score: 95, skills: ["Python", "PyTorch", "NLP", "MLOps", "Docker", "Kubernetes"], exp: "7 years", email: "sneha@email.com", avatar: "SI", avatarColor: "#D4537E", scheduled: "May 20, 11:00 AM" },
  { id: 5, name: "Kiran Reddy", role: "Product Designer", jobId: 3, stage: "Applied", score: 83, skills: ["Figma", "Sketch", "UX Research", "Prototyping"], exp: "5 years", email: "kiran@email.com", avatar: "KR", avatarColor: "#BA7517", scheduled: null },
  { id: 6, name: "Divya Krishnan", role: "Backend Engineer", jobId: 4, stage: "Hired", score: 91, skills: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS"], exp: "5 years", email: "divya@email.com", avatar: "DK", avatarColor: "#378ADD", scheduled: null },
  { id: 7, name: "Vikram Pillai", role: "Senior Frontend Engineer", jobId: 1, stage: "Screening", score: 74, skills: ["React", "JavaScript", "CSS"], exp: "2 years", email: "vikram@email.com", avatar: "VP", avatarColor: "#639922", scheduled: null },
  { id: 8, name: "Ananya Bose", role: "ML Engineer", jobId: 2, stage: "Interview", score: 88, skills: ["Python", "PyTorch", "Computer Vision", "Docker"], exp: "4 years", email: "ananya@email.com", avatar: "AB", avatarColor: "#6C63FF", scheduled: "May 21, 3:30 PM" },
];

const STAGES = ["Applied", "Screening", "Interview", "Offer", "Hired"];
const STAGE_COLORS = { Applied: "#888780", Screening: "#378ADD", Interview: "#BA7517", Offer: "#1D9E75", Hired: "#6C63FF" };

const TIME_SLOTS = ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM"];
const UPCOMING_DATES = ["May 19, Mon", "May 20, Tue", "May 21, Wed", "May 22, Thu", "May 23, Fri"];

function ScoreBadge({ score }) {
  const color = score >= 90 ? "#1D9E75" : score >= 75 ? "#BA7517" : "#D85A30";
  const bg = score >= 90 ? "#E1F5EE" : score >= 75 ? "#FAEEDA" : "#FAECE7";
  return (
    <span style={{ background: bg, color, fontSize: 12, fontWeight: 500, padding: "2px 8px", borderRadius: 20, display: "inline-flex", alignItems: "center", gap: 3 }}>
      ★ {score}
    </span>
  );
}

function Avatar({ initials, color, size = 36 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: color + "22", color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 500, flexShrink: 0, border: `1.5px solid ${color}44` }}>
      {initials}
    </div>
  );
}

function SkillTag({ skill, matched }) {
  return (
    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: matched ? "#E1F5EE" : "#F1EFE8", color: matched ? "#0F6E56" : "#5F5E5A", border: `0.5px solid ${matched ? "#5DCAA5" : "#B4B2A9"}`, display: "inline-block", marginBottom: 4 }}>
      {matched && "✓ "}{skill}
    </span>
  );
}

function AIScreeningPanel({ onClose }) {
  const [jobDesc, setJobDesc] = useState("");
  const [resume, setResume] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runScreening = async () => {
    if (!jobDesc.trim() || !resume.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are an expert recruiter AI. Analyze this resume against the job description and return ONLY a valid JSON object with no markdown, no preamble.

JOB DESCRIPTION:
${jobDesc}

RESUME:
${resume}

Return exactly this JSON structure:
{
  "score": <number 0-100>,
  "verdict": "<Strong Match|Good Match|Partial Match|Weak Match>",
  "summary": "<2 sentences about fit>",
  "matched_skills": ["skill1", "skill2"],
  "missing_skills": ["skill1", "skill2"],
  "strengths": ["point1", "point2", "point3"],
  "concerns": ["concern1", "concern2"],
  "recommendation": "<Proceed to Interview|Consider for Screening|Reject>"
}`
          }]
        })
      });
      const data = await resp.json();
      const text = data.content?.find(b => b.type === "text")?.text || "";
      const clean = text.replace(/```json|```/g, "").trim();
      setResult(JSON.parse(clean));
    } catch (e) {
      setResult({ error: "Screening failed. Please try again." });
    }
    setLoading(false);
  };

  const recColor = result?.recommendation === "Proceed to Interview" ? "#1D9E75" : result?.recommendation === "Consider for Screening" ? "#BA7517" : "#D85A30";
  const recBg = result?.recommendation === "Proceed to Interview" ? "#E1F5EE" : result?.recommendation === "Consider for Screening" ? "#FAEEDA" : "#FAECE7";

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 }}>
      <div style={{ background: "var(--color-background-primary)", borderRadius: 16, width: "100%", maxWidth: 760, maxHeight: "90vh", overflow: "auto", padding: 28, border: "0.5px solid var(--color-border-tertiary)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 17, fontWeight: 500 }}>AI Resume Screener</h2>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--color-text-secondary)" }}>Powered by Claude — paste job description & resume</p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "var(--color-text-secondary)", padding: 4 }}>✕</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>JOB DESCRIPTION</label>
            <textarea value={jobDesc} onChange={e => setJobDesc(e.target.value)} placeholder="Paste job description here..." style={{ width: "100%", height: 180, padding: 10, fontSize: 13, borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} />
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>CANDIDATE RESUME</label>
            <textarea value={resume} onChange={e => setResume(e.target.value)} placeholder="Paste candidate resume here..." style={{ width: "100%", height: 180, padding: 10, fontSize: 13, borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", resize: "vertical", boxSizing: "border-box", fontFamily: "inherit" }} />
          </div>
        </div>

        <button onClick={runScreening} disabled={loading || !jobDesc.trim() || !resume.trim()} style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontSize: 14, fontWeight: 500, cursor: loading ? "wait" : "pointer", opacity: (!jobDesc.trim() || !resume.trim()) ? 0.5 : 1, marginBottom: 20 }}>
          {loading ? "⟳ Analyzing..." : "⚡ Run AI Screening"}
        </button>

        {result?.error && <p style={{ color: "#D85A30", fontSize: 13 }}>{result.error}</p>}

        {result && !result.error && (
          <div style={{ display: "grid", gap: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 16, alignItems: "center", background: "var(--color-background-secondary)", padding: "16px 20px", borderRadius: 12 }}>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 36, fontWeight: 500, color: result.score >= 90 ? "#1D9E75" : result.score >= 75 ? "#BA7517" : "#D85A30" }}>{result.score}</div>
                <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>AI SCORE</div>
              </div>
              <div style={{ paddingLeft: 16, borderLeft: "0.5px solid var(--color-border-tertiary)" }}>
                <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>{result.verdict}</div>
                <p style={{ fontSize: 13, color: "var(--color-text-secondary)", margin: 0, lineHeight: 1.6 }}>{result.summary}</p>
              </div>
              <span style={{ background: recBg, color: recColor, fontSize: 12, fontWeight: 500, padding: "6px 12px", borderRadius: 20, whiteSpace: "nowrap" }}>{result.recommendation}</span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", margin: "0 0 8px" }}>MATCHED SKILLS</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {result.matched_skills?.map(s => <SkillTag key={s} skill={s} matched />)}
                </div>
              </div>
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", margin: "0 0 8px" }}>MISSING SKILLS</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                  {result.missing_skills?.map(s => <SkillTag key={s} skill={s} matched={false} />)}
                </div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: "#0F6E56", margin: "0 0 8px" }}>STRENGTHS</p>
                {result.strengths?.map((s, i) => <div key={i} style={{ fontSize: 13, color: "var(--color-text-primary)", marginBottom: 4, paddingLeft: 12, borderLeft: "2px solid #5DCAA5" }}>{s}</div>)}
              </div>
              <div>
                <p style={{ fontSize: 12, fontWeight: 500, color: "#993C1D", margin: "0 0 8px" }}>CONCERNS</p>
                {result.concerns?.map((s, i) => <div key={i} style={{ fontSize: 13, color: "var(--color-text-primary)", marginBottom: 4, paddingLeft: 12, borderLeft: "2px solid #F0997B" }}>{s}</div>)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PipelineView({ candidates, onUpdateStage }) {
  const [dragging, setDragging] = useState(null);
  const [over, setOver] = useState(null);

  const handleDragStart = (e, cand) => { setDragging(cand); e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver = (e, stage) => { e.preventDefault(); setOver(stage); };
  const handleDrop = (e, stage) => { e.preventDefault(); if (dragging) onUpdateStage(dragging.id, stage); setDragging(null); setOver(null); };
  const handleDragEnd = () => { setDragging(null); setOver(null); };

  return (
    <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 8 }}>
      {STAGES.map(stage => {
        const stageCands = candidates.filter(c => c.stage === stage).sort((a, b) => b.score - a.score);
        const stageColor = STAGE_COLORS[stage];
        const isOver = over === stage;
        return (
          <div key={stage} onDragOver={e => handleDragOver(e, stage)} onDrop={e => handleDrop(e, stage)} style={{ minWidth: 200, flex: 1, background: isOver ? stageColor + "11" : "var(--color-background-secondary)", borderRadius: 12, padding: "12px 10px", border: `0.5px solid ${isOver ? stageColor : "var(--color-border-tertiary)"}`, transition: "all 0.15s" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontSize: 12, fontWeight: 500, color: stageColor }}>{stage.toUpperCase()}</span>
              <span style={{ fontSize: 11, background: stageColor + "22", color: stageColor, padding: "1px 7px", borderRadius: 20 }}>{stageCands.length}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {stageCands.map(c => (
                <div key={c.id} draggable onDragStart={e => handleDragStart(e, c)} onDragEnd={handleDragEnd} style={{ background: "var(--color-background-primary)", border: dragging?.id === c.id ? `1.5px solid ${COLORS.accent}` : "0.5px solid var(--color-border-tertiary)", borderRadius: 10, padding: "10px 12px", cursor: "grab", transition: "box-shadow 0.1s", opacity: dragging?.id === c.id ? 0.6 : 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                    <Avatar initials={c.avatar} color={c.avatarColor} size={28} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{c.exp}</div>
                    </div>
                    <ScoreBadge score={c.score} />
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 3 }}>
                    {c.skills.slice(0, 3).map(s => <span key={s} style={{ fontSize: 10, padding: "1px 6px", borderRadius: 20, background: "var(--color-background-tertiary)", color: "var(--color-text-secondary)", border: "0.5px solid var(--color-border-tertiary)" }}>{s}</span>)}
                    {c.skills.length > 3 && <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>+{c.skills.length - 3}</span>}
                  </div>
                  {c.scheduled && <div style={{ fontSize: 10, marginTop: 6, color: "#1D9E75", display: "flex", alignItems: "center", gap: 3 }}>📅 {c.scheduled}</div>}
                </div>
              ))}
              {stageCands.length === 0 && <div style={{ fontSize: 12, color: "var(--color-text-secondary)", textAlign: "center", padding: "20px 0", border: "0.5px dashed var(--color-border-tertiary)", borderRadius: 8 }}>Drop candidates here</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ScheduleModal({ candidate, onClose, onSchedule }) {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [type, setType] = useState("Video Call");

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 }}>
      <div style={{ background: "var(--color-background-primary)", borderRadius: 16, width: "100%", maxWidth: 420, padding: 28, border: "0.5px solid var(--color-border-tertiary)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>Schedule Interview</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "var(--color-text-secondary)" }}>✕</button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "var(--color-background-secondary)", borderRadius: 10, marginBottom: 20 }}>
          <Avatar initials={candidate.avatar} color={candidate.avatarColor} size={36} />
          <div>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{candidate.name}</div>
            <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{candidate.role}</div>
          </div>
          <ScoreBadge score={candidate.score} />
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>DATE</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {UPCOMING_DATES.map(d => (
                <button key={d} onClick={() => setDate(d)} style={{ fontSize: 12, padding: "5px 10px", borderRadius: 8, border: date === d ? `1.5px solid ${COLORS.accent}` : "0.5px solid var(--color-border-secondary)", background: date === d ? COLORS.accent + "11" : "transparent", color: date === d ? COLORS.accent : "var(--color-text-primary)", cursor: "pointer", fontWeight: date === d ? 500 : 400 }}>{d}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>TIME SLOT</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {TIME_SLOTS.map(t => (
                <button key={t} onClick={() => setTime(t)} style={{ fontSize: 12, padding: "5px 10px", borderRadius: 8, border: time === t ? `1.5px solid ${COLORS.accent}` : "0.5px solid var(--color-border-secondary)", background: time === t ? COLORS.accent + "11" : "transparent", color: time === t ? COLORS.accent : "var(--color-text-primary)", cursor: "pointer", fontWeight: time === t ? 500 : 400 }}>{t}</button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>TYPE</label>
            <div style={{ display: "flex", gap: 6 }}>
              {["Video Call", "In-person", "Phone"].map(tp => (
                <button key={tp} onClick={() => setType(tp)} style={{ fontSize: 12, padding: "5px 12px", borderRadius: 8, border: type === tp ? `1.5px solid ${COLORS.accent}` : "0.5px solid var(--color-border-secondary)", background: type === tp ? COLORS.accent + "11" : "transparent", color: type === tp ? COLORS.accent : "var(--color-text-primary)", cursor: "pointer", fontWeight: type === tp ? 500 : 400 }}>{tp}</button>
              ))}
            </div>
          </div>
        </div>

        <button onClick={() => { if (date && time) { onSchedule(candidate.id, `${date}, ${time}`); onClose(); } }} disabled={!date || !time} style={{ marginTop: 20, width: "100%", background: COLORS.accent, color: "#fff", border: "none", borderRadius: 8, padding: "10px 0", fontSize: 14, fontWeight: 500, cursor: !date || !time ? "not-allowed" : "pointer", opacity: !date || !time ? 0.5 : 1 }}>
          Confirm Interview — {date} {time}
        </button>
      </div>
    </div>
  );
}

export default function ATSPlatform() {
  const [view, setView] = useState("dashboard");
  const [candidates, setCandidates] = useState(INIT_CANDIDATES);
  const [showAIScreener, setShowAIScreener] = useState(false);
  const [scheduleFor, setScheduleFor] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  const updateStage = useCallback((id, stage) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, stage } : c));
  }, []);

  const scheduleInterview = useCallback((id, slot) => {
    setCandidates(prev => prev.map(c => c.id === id ? { ...c, scheduled: slot, stage: c.stage === "Applied" || c.stage === "Screening" ? "Interview" : c.stage } : c));
  }, []);

  const totalApplicants = JOBS.reduce((s, j) => s + j.applicants, 0);
  const hiredCount = candidates.filter(c => c.stage === "Hired").length;
  const scheduledCount = candidates.filter(c => c.scheduled).length;
  const avgScore = Math.round(candidates.reduce((s, c) => s + c.score, 0) / candidates.length);

  const navItems = [
    { id: "dashboard", icon: "⊟", label: "Dashboard" },
    { id: "jobs", icon: "◈", label: "Job Postings" },
    { id: "pipeline", icon: "⇒", label: "Pipeline" },
    { id: "candidates", icon: "◉", label: "Candidates" },
    { id: "schedule", icon: "⊕", label: "Schedule" },
  ];

  const filteredCandidates = selectedJob ? candidates.filter(c => c.jobId === selectedJob) : candidates;

  return (
    <div style={{ display: "flex", height: "100vh", minHeight: 600, fontFamily: "var(--font-sans)", background: "var(--color-background-tertiary)", position: "relative" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: COLORS.sidebar, display: "flex", flexDirection: "column", padding: "20px 0", flexShrink: 0 }}>
        <div style={{ padding: "0 20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, background: COLORS.accent, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#fff", fontWeight: 700 }}>R</div>
            <div>
              <div style={{ color: "#fff", fontSize: 14, fontWeight: 500 }}>RecruitAI</div>
              <div style={{ color: "#ffffff55", fontSize: 11 }}>ATS Platform</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "0 10px" }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setView(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "9px 12px", borderRadius: 8, border: "none", cursor: "pointer", marginBottom: 2, background: view === item.id ? COLORS.sidebarActive : "transparent", color: view === item.id ? "#fff" : "#ffffff88", fontSize: 13, fontWeight: view === item.id ? 500 : 400, textAlign: "left", transition: "all 0.15s" }}>
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              {item.label}
              {view === item.id && <div style={{ marginLeft: "auto", width: 3, height: 3, borderRadius: "50%", background: COLORS.accent }} />}
            </button>
          ))}
        </nav>

        <div style={{ padding: "16px 20px", borderTop: "0.5px solid #ffffff15" }}>
          <button onClick={() => setShowAIScreener(true)} style={{ width: "100%", background: COLORS.accent, color: "#fff", border: "none", borderRadius: 8, padding: "9px 0", fontSize: 12, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            ⚡ AI Screener
          </button>
        </div>

        <div style={{ padding: "12px 20px 0" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Avatar initials="HR" color={COLORS.accent} size={28} />
            <div>
              <div style={{ color: "#fff", fontSize: 12, fontWeight: 500 }}>HR Admin</div>
              <div style={{ color: "#ffffff55", fontSize: 11 }}>admin@company.com</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column" }}>
        {/* Header */}
        <div style={{ padding: "16px 24px", background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 17, fontWeight: 500 }}>
              {view === "dashboard" ? "Dashboard" : view === "jobs" ? "Job Postings" : view === "pipeline" ? "Hiring Pipeline" : view === "candidates" ? "Candidates" : "Interview Schedule"}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "var(--color-text-secondary)" }}>
              {view === "pipeline" ? "Drag candidates across stages" : `${filteredCandidates.length} candidates total`}
            </p>
          </div>
          {view === "pipeline" || view === "candidates" ? (
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <select value={selectedJob ?? ""} onChange={e => setSelectedJob(e.target.value ? Number(e.target.value) : null)} style={{ fontSize: 12, padding: "6px 10px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }}>
                <option value="">All Jobs</option>
                {JOBS.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
              </select>
              <button onClick={() => setShowAIScreener(true)} style={{ background: COLORS.accent, color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 12, fontWeight: 500, cursor: "pointer" }}>⚡ Screen Resume</button>
            </div>
          ) : null}
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: 24, overflow: "auto" }}>

          {/* DASHBOARD */}
          {view === "dashboard" && (
            <div>
              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
                {[
                  { label: "OPEN ROLES", value: JOBS.filter(j => j.status === "active").length, color: COLORS.accent },
                  { label: "TOTAL APPLICANTS", value: totalApplicants, color: COLORS.blue },
                  { label: "AVG AI SCORE", value: avgScore + "%", color: COLORS.teal },
                  { label: "HIRED THIS CYCLE", value: hiredCount, color: COLORS.coral },
                ].map(s => (
                  <div key={s.label} style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: "16px 20px", border: "0.5px solid var(--color-border-tertiary)" }}>
                    <div style={{ fontSize: 11, color: "var(--color-text-secondary)", fontWeight: 500, marginBottom: 6 }}>{s.label}</div>
                    <div style={{ fontSize: 30, fontWeight: 500, color: s.color }}>{s.value}</div>
                  </div>
                ))}
              </div>

              {/* Pipeline Overview */}
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 16 }}>
                <div style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: 20, border: "0.5px solid var(--color-border-tertiary)" }}>
                  <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 500 }}>Pipeline stages</h3>
                  {STAGES.map(stage => {
                    const count = candidates.filter(c => c.stage === stage).length;
                    const pct = Math.round((count / candidates.length) * 100);
                    const col = STAGE_COLORS[stage];
                    return (
                      <div key={stage} style={{ marginBottom: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                          <span style={{ color: "var(--color-text-primary)" }}>{stage}</span>
                          <span style={{ color: col, fontWeight: 500 }}>{count} candidates</span>
                        </div>
                        <div style={{ height: 6, background: "var(--color-background-secondary)", borderRadius: 999 }}>
                          <div style={{ height: "100%", width: `${pct}%`, background: col, borderRadius: 999, transition: "width 0.5s" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: 20, border: "0.5px solid var(--color-border-tertiary)", flex: 1 }}>
                    <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 500 }}>Scheduled interviews</h3>
                    {candidates.filter(c => c.scheduled).map(c => (
                      <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                        <Avatar initials={c.avatar} color={c.avatarColor} size={28} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                          <div style={{ fontSize: 11, color: COLORS.teal }}>{c.scheduled}</div>
                        </div>
                      </div>
                    ))}
                    {candidates.filter(c => c.scheduled).length === 0 && <p style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>No interviews scheduled.</p>}
                  </div>
                </div>
              </div>

              {/* Top Candidates */}
              <div style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: 20, border: "0.5px solid var(--color-border-tertiary)" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 500 }}>Top AI-ranked candidates</h3>
                <div style={{ display: "grid", gap: 10 }}>
                  {[...candidates].sort((a, b) => b.score - a.score).slice(0, 4).map(c => (
                    <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", background: "var(--color-background-secondary)", borderRadius: 10 }}>
                      <Avatar initials={c.avatar} color={c.avatarColor} size={34} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{c.role} · {c.exp}</div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: STAGE_COLORS[c.stage] + "22", color: STAGE_COLORS[c.stage] }}>{c.stage}</span>
                        <ScoreBadge score={c.score} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* JOBS */}
          {view === "jobs" && (
            <div style={{ display: "grid", gap: 12 }}>
              {JOBS.map(job => {
                const jobCandidates = candidates.filter(c => c.jobId === job.id);
                return (
                  <div key={job.id} style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: 20, border: "0.5px solid var(--color-border-tertiary)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 500 }}>{job.title}</h3>
                          <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: job.status === "active" ? "#E1F5EE" : "#FAEEDA", color: job.status === "active" ? "#0F6E56" : "#854F0B" }}>{job.status}</span>
                        </div>
                        <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{job.dept} · {job.loc} · Posted {job.posted}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 22, fontWeight: 500, color: COLORS.accent }}>{job.applicants}</div>
                        <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>applicants</div>
                      </div>
                    </div>
                    <div style={{ margin: "14px 0 10px" }}>
                      <div style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>REQUIRED SKILLS</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                        {job.skills.map(s => <SkillTag key={s} skill={s} matched={false} />)}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
                      {STAGES.map(stage => {
                        const n = jobCandidates.filter(c => c.stage === stage).length;
                        return n > 0 ? <span key={stage} style={{ fontSize: 11, padding: "2px 8px", borderRadius: 20, background: STAGE_COLORS[stage] + "22", color: STAGE_COLORS[stage] }}>{stage}: {n}</span> : null;
                      })}
                      <button onClick={() => { setSelectedJob(job.id); setView("pipeline"); }} style={{ marginLeft: "auto", fontSize: 12, padding: "5px 12px", borderRadius: 8, border: `0.5px solid ${COLORS.accent}`, background: "transparent", color: COLORS.accent, cursor: "pointer" }}>View pipeline →</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* PIPELINE */}
          {view === "pipeline" && <PipelineView candidates={filteredCandidates} onUpdateStage={updateStage} />}

          {/* CANDIDATES */}
          {view === "candidates" && (
            <div style={{ display: "grid", gap: 10 }}>
              {[...filteredCandidates].sort((a, b) => b.score - a.score).map(c => {
                const job = JOBS.find(j => j.id === c.jobId);
                const matchedSkills = job ? c.skills.filter(s => job.skills.includes(s)) : [];
                return (
                  <div key={c.id} style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: "14px 18px", border: "0.5px solid var(--color-border-tertiary)", display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 14, alignItems: "center" }}>
                    <Avatar initials={c.avatar} color={c.avatarColor} size={40} />
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                        <span style={{ fontSize: 14, fontWeight: 500 }}>{c.name}</span>
                        <span style={{ fontSize: 11, color: STAGE_COLORS[c.stage], background: STAGE_COLORS[c.stage] + "22", padding: "1px 7px", borderRadius: 20 }}>{c.stage}</span>
                        <ScoreBadge score={c.score} />
                      </div>
                      <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 6 }}>{c.role} · {c.exp} · {c.email}</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                        {c.skills.map(s => <SkillTag key={s} skill={s} matched={job?.skills.includes(s)} />)}
                      </div>
                      {c.scheduled && <div style={{ fontSize: 11, marginTop: 6, color: COLORS.teal }}>📅 Scheduled: {c.scheduled}</div>}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
                      <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>Match: <span style={{ color: matchedSkills.length >= 3 ? COLORS.teal : COLORS.amber, fontWeight: 500 }}>{job ? `${matchedSkills.length}/${job.skills.length}` : "—"}</span></div>
                      {(c.stage === "Screening" || c.stage === "Interview" || c.stage === "Offer") && !c.scheduled && (
                        <button onClick={() => setScheduleFor(c)} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 7, border: `0.5px solid ${COLORS.accent}`, background: "transparent", color: COLORS.accent, cursor: "pointer" }}>Schedule</button>
                      )}
                      {c.stage !== "Hired" && c.stage !== "Offer" && (
                        <select value={c.stage} onChange={e => updateStage(c.id, e.target.value)} style={{ fontSize: 11, padding: "4px 6px", borderRadius: 7, border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }}>
                          {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* SCHEDULE */}
          {view === "schedule" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16 }}>
                <div style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: 20, border: "0.5px solid var(--color-border-tertiary)" }}>
                  <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 500 }}>Awaiting scheduling</h3>
                  {candidates.filter(c => !c.scheduled && (c.stage === "Screening" || c.stage === "Interview")).map(c => (
                    <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10, padding: "8px 10px", background: "var(--color-background-secondary)", borderRadius: 8 }}>
                      <Avatar initials={c.avatar} color={c.avatarColor} size={28} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: "var(--color-text-secondary)" }}>{c.stage}</div>
                      </div>
                      <button onClick={() => setScheduleFor(c)} style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, border: `0.5px solid ${COLORS.accent}`, background: "transparent", color: COLORS.accent, cursor: "pointer", flexShrink: 0 }}>Book</button>
                    </div>
                  ))}
                </div>

                <div style={{ background: "var(--color-background-primary)", borderRadius: 12, padding: 20, border: "0.5px solid var(--color-border-tertiary)" }}>
                  <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 500 }}>Confirmed interviews</h3>
                  {candidates.filter(c => c.scheduled).length === 0 && <p style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>No interviews scheduled yet.</p>}
                  <div style={{ display: "grid", gap: 10 }}>
                    {candidates.filter(c => c.scheduled).map(c => (
                      <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", background: "var(--color-background-secondary)", borderRadius: 10, border: "0.5px solid var(--color-border-tertiary)" }}>
                        <Avatar initials={c.avatar} color={c.avatarColor} size={36} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                          <div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{c.role}</div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 12, color: COLORS.teal, fontWeight: 500 }}>📅 {c.scheduled}</div>
                          <ScoreBadge score={c.score} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAIScreener && <AIScreeningPanel onClose={() => setShowAIScreener(false)} />}
      {scheduleFor && <ScheduleModal candidate={scheduleFor} onClose={() => setScheduleFor(null)} onSchedule={scheduleInterview} />}
    </div>
  );
}
