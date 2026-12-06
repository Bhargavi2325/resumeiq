import { useEffect, useState } from "react";
import {
  ArrowRight, BarChart3, BriefcaseBusiness, Check, ChevronRight, Download,
  FileText, LayoutDashboard, LogOut, Moon, Plus, Search, Settings,
  Sparkles, Sun, Target, UploadCloud, UserRound,
} from "lucide-react";
import { RadialBarChart, RadialBar, ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } from "recharts";
import { api } from "./api";
import type { AnalysisSummary, Report, Rewrite } from "./types";

type View = "landing" | "dashboard" | "upload" | "report" | "roadmap" | "editor";

export default function App() {
  const [view, setView] = useState<View>("landing");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [token, setToken] = useState(localStorage.getItem("resumeiq_token"));
  const [authOpen, setAuthOpen] = useState(false);
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (token) loadAnalyses();
  }, [token]);

  async function loadAnalyses() {
    try {
      setAnalyses(await api.list() as AnalysisSummary[]);
    } catch {
      setToken(null);
      localStorage.removeItem("resumeiq_token");
    }
  }

  function openApp() {
    if (token) setView("dashboard");
    else setAuthOpen(true);
  }

  function logout() {
    localStorage.removeItem("resumeiq_token");
    setToken(null);
    setView("landing");
  }

  async function openAnalysis(id: number) {
    setReport(await api.get(id) as Report);
    setView("report");
  }

  return (
    <div className="app-shell">
      {toast && <div className="toast" onAnimationEnd={() => setToast("")}>{toast}</div>}
      {view !== "landing" && (
        <Sidebar view={view} setView={setView} theme={theme} setTheme={setTheme} logout={logout} />
      )}
      <main className={view === "landing" ? "landing-main" : "content"}>
        {view === "landing" && (
          <Landing theme={theme} setTheme={setTheme} openApp={openApp} />
        )}
        {view === "dashboard" && (
          <Dashboard analyses={analyses} setView={setView} openAnalysis={openAnalysis} />
        )}
        {view === "upload" && (
          <UploadView setReport={(value) => { setReport(value); setView("report"); loadAnalyses(); }} />
        )}
        {view === "report" && report && (
          <ReportView report={report} setView={setView} setToast={setToast} />
        )}
        {view === "roadmap" && report && (
          <RoadmapView report={report} />
        )}
        {view === "editor" && report && (
          <EditorView report={report} setToast={setToast} />
        )}
      </main>
      {authOpen && (
        <AuthModal
          close={() => setAuthOpen(false)}
          success={(nextToken) => {
            localStorage.setItem("resumeiq_token", nextToken);
            setToken(nextToken);
            setAuthOpen(false);
            setView("dashboard");
          }}
        />
      )}
    </div>
  );
}

function Sidebar({ view, setView, theme, setTheme, logout }: {
  view: View; setView: (view: View) => void; theme: "light" | "dark";
  setTheme: (theme: "light" | "dark") => void; logout: () => void;
}) {
  const items = [
    { id: "dashboard" as View, label: "Dashboard", icon: LayoutDashboard },
    { id: "upload" as View, label: "New analysis", icon: Plus },
  ];
  if (["report", "roadmap", "editor"].includes(view)) {
    items.push(
      { id: "report" as View, label: "Analysis", icon: BarChart3 },
      { id: "roadmap" as View, label: "Skill roadmap", icon: Target },
      { id: "editor" as View, label: "Resume editor", icon: FileText },
    );
  }
  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => setView("dashboard")}><span>R</span> ResumeIQ</button>
      <nav>
        {items.map((item) => (
          <button key={item.id} className={view === item.id ? "nav-item active" : "nav-item"} onClick={() => setView(item.id)}>
            <item.icon size={18} /><span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-item" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}<span>{theme === "light" ? "Dark theme" : "Light theme"}</span>
        </button>
        <button className="nav-item"><Settings size={18} /><span>Settings</span></button>
        <button className="nav-item" onClick={logout}><LogOut size={18} /><span>Sign out</span></button>
      </div>
    </aside>
  );
}

function Landing({ theme, setTheme, openApp }: { theme: "light" | "dark"; setTheme: (theme: "light" | "dark") => void; openApp: () => void }) {
  return (
    <>
      <header className="landing-nav">
        <button className="brand"><span>R</span> ResumeIQ</button>
        <div className="nav-actions">
          <button className="icon-button" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button className="button ghost" onClick={openApp}>Sign in</button>
          <button className="button primary" onClick={openApp}>Analyze resume <ArrowRight size={17} /></button>
        </div>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> Evidence-based career intelligence</div>
          <h1>Know exactly how your resume fits the <em>job.</em></h1>
          <p>Go beyond keyword matching. ResumeIQ analyzes your real experience, projects, gaps, and application readiness against every role.</p>
          <div className="hero-actions">
            <button className="button primary large" onClick={openApp}><UploadCloud size={19} /> Upload resume</button>
            <button className="button ghost large" onClick={openApp}>View demo <ChevronRight size={18} /></button>
          </div>
          <div className="trust-row"><span><Check size={15} /> Original resume preserved</span><span><Check size={15} /> Evidence-based scores</span></div>
        </div>
        <div className="hero-preview">
          <div className="preview-header"><span /><span /><span /></div>
          <div className="preview-grid">
            <div className="score-card"><span>Job fit</span><strong>84</strong><small>/ 100</small></div>
            <div className="preview-dims">
              {[["Technical skills", "92"], ["Experience", "78"], ["Projects", "88"]].map(([name, value]) =>
                <div key={name}><span>{name}</span><b>{value}%</b><i><u style={{ width: `${value}%` }} /></i></div>
              )}
            </div>
          </div>
        </div>
      </section>
      <section className="feature-strip">
        {[
          ["01", "Deep evidence analysis", "Understand implied skills and supporting experience."],
          ["02", "Transparent scoring", "See how every dimension contributes to job fit."],
          ["03", "Actionable improvements", "Get tailored rewrites, gaps, and a learning roadmap."],
        ].map(([num, title, text]) => (
          <article key={num}><small>{num}</small><h3>{title}</h3><p>{text}</p></article>
        ))}
      </section>
    </>
  );
}

function AuthModal({ close, success }: { close: () => void; success: (token: string) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      if (mode === "register") await api.register(email, password, name);
      const result = await api.login(email, password);
      success(result.access_token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={close}>
      <form className="auth-modal" onSubmit={submit} onMouseDown={(event) => event.stopPropagation()}>
        <button type="button" className="modal-close" onClick={close}>×</button>
        <div className="brand-modal"><span>R</span></div>
        <h2>{mode === "login" ? "Welcome back" : "Create your workspace"}</h2>
        <p>{mode === "login" ? "Sign in to continue your career analysis." : "Start your evidence-based resume analysis."}</p>
        {mode === "register" && <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>}
        <label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required /></label>
        {error && <div className="form-error">{error}</div>}
        <button className="button primary full" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
        <button type="button" className="text-button" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "New here? Create an account" : "Already have an account? Sign in"}
        </button>
      </form>
    </div>
  );
}

function Dashboard({ analyses, setView, openAnalysis }: {
  analyses: AnalysisSummary[]; setView: (view: View) => void; openAnalysis: (id: number) => void;
}) {
  const average = analyses.length
    ? Math.round(analyses.reduce((sum, item) => sum + item.compatibility_score, 0) / analyses.length)
    : 0;
  return (
    <div className="page">
      <header className="page-header">
        <div><p className="breadcrumb">Workspace</p><h1>Career dashboard</h1></div>
        <button className="button primary" onClick={() => setView("upload")}><Plus size={17} /> New analysis</button>
      </header>
      <section className="metric-grid">
        <article className="metric-card"><span>Total analyses</span><strong>{analyses.length}</strong><small>Saved resume versions</small></article>
        <article className="metric-card"><span>Average match</span><strong>{average}<i>%</i></strong><small>Across all target roles</small></article>
        <article className="metric-card accent"><span>Next action</span><strong>Improve evidence</strong><small>Turn experience into proof</small></article>
      </section>
      <section className="panel">
        <div className="panel-header"><div><p className="eyebrow-small">Recent work</p><h2>Job match history</h2></div><Search size={18} /></div>
        {analyses.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><BriefcaseBusiness size={24} /></div>
            <h3>No analyses yet</h3><p>Upload a resume and target job to create your first evidence-based report.</p>
            <button className="button primary" onClick={() => setView("upload")}><Plus size={17} /> Analyze a job</button>
          </div>
        ) : (
          <div className="analysis-list">
            {analyses.map((item) => (
              <button className="analysis-row" key={item.id} onClick={() => openAnalysis(item.id)}>
                <div className="file-icon"><FileText size={20} /></div>
                <div className="analysis-title"><strong>{item.title}</strong><span>{item.original_filename || "Pasted resume"} · {new Date(item.created_at).toLocaleDateString()}</span></div>
                <div className="match-pill">{Math.round(item.compatibility_score)}% match</div>
                <ChevronRight size={18} />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function UploadView({ setReport }: { setReport: (report: Report) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [job, setJob] = useState("");
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function analyze(event: React.FormEvent) {
    event.preventDefault();
    if (!job.trim() || (!file && resumeText.trim().length < 20)) {
      setError("Add a resume and a job description.");
      return;
    }
    setBusy(true); setError("");
    try {
      const result = file
        ? await api.analyzeUpload(file, job, title || "Resume Analysis")
        : await api.analyzeText(resumeText, job, title || "Resume Analysis");
      setReport(result as Report);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page narrow">
      <header className="page-header"><div><p className="breadcrumb">New analysis</p><h1>Analyze a job fit</h1></div></header>
      <form className="upload-layout" onSubmit={analyze}>
        <section className="panel">
          <div className="step-title"><span>1</span><div><h2>Add your resume</h2><p>Upload a PDF/DOCX or paste plain text</p></div></div>
          <label className={file ? "dropzone selected" : "dropzone"}>
            <input type="file" accept=".pdf,.docx,.txt" onChange={(event) => setFile(event.target.files?.[0] || null)} />
            <div className="drop-icon">{file ? <Check size={22} /> : <UploadCloud size={22} />}</div>
            <strong>{file ? file.name : "Drop your resume here"}</strong>
            <span>{file ? `${Math.round(file.size / 1024)} KB` : "PDF, DOCX or TXT · max 10 MB"}</span>
          </label>
          {!file && (
            <label className="text-area-label">Or paste resume text
              <textarea value={resumeText} onChange={(event) => setResumeText(event.target.value)} placeholder="Paste the resume content..." />
            </label>
          )}
        </section>
        <section className="panel">
          <div className="step-title"><span>2</span><div><h2>Add the target role</h2><p>Paste the job description or key requirements</p></div></div>
          <label className="field">Analysis name<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Senior Frontend Engineer" /></label>
          <label className="text-area-label">Job description
            <textarea className="job-text" value={job} onChange={(event) => setJob(event.target.value)} placeholder="Paste the complete job description..." />
          </label>
        </section>
        {error && <div className="form-error span-two">{error}</div>}
        <button className="button primary analyze-button" disabled={busy}>
          {busy ? <><span className="spinner" /> Analyzing evidence...</> : <>Analyze job fit <Sparkles size={17} /></>}
        </button>
      </form>
    </div>
  );
}

function ReportView({ report, setView, setToast }: {
  report: Report; setView: (view: View) => void; setToast: (value: string) => void;
}) {
  const chartData = [{ name: "Fit", value: report.overall_score }];
  async function download() {
    if (!report.analysis_id) {
      setToast("Save this analysis before downloading.");
      return;
    }
    const token = localStorage.getItem("resumeiq_token");
    const response = await fetch(`http://localhost:8000/api/analyses/${report.analysis_id}/export/pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) return setToast("Could not generate PDF.");
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = `resumeiq-${report.analysis_id}.pdf`; anchor.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="page">
      <header className="page-header">
        <div><p className="breadcrumb">Analysis report</p><h1>Job fit intelligence</h1></div>
        <button className="button ghost" onClick={download}><Download size={17} /> Export PDF</button>
      </header>
      <section className="report-grid">
        <article className="score-panel">
          <div className="score-chart">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart innerRadius="78%" outerRadius="100%" data={chartData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={12} fill="#6c5ce7" background />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="score-center"><strong>{report.overall_score}</strong><span>/100</span></div>
          </div>
          <div><span className="status-label">Overall compatibility</span><h2>{report.readiness}</h2><p>{report.executive_summary}</p></div>
        </article>
        <article className="panel action-panel">
          <p className="eyebrow-small">Application strategy</p><h2>Top next actions</h2>
          <ol>{report.application_strategy.slice(0, 4).map((item, index) => <li key={item}><span>{index + 1}</span>{item}</li>)}</ol>
          <button className="text-button row-action" onClick={() => setView("roadmap")}>Open skill roadmap <ArrowRight size={16} /></button>
        </article>
      </section>
      <section className="panel dimensions-panel">
        <div className="panel-header"><div><p className="eyebrow-small">Score breakdown</p><h2>Compatibility dimensions</h2></div></div>
        <div className="dimension-list">
          {report.dimensions.map((dimension) => (
            <article className="dimension-card" key={dimension.name}>
              <div className="dimension-top"><div><h3>{dimension.name}</h3><span>{dimension.weight}% weight</span></div><strong className={dimension.score >= 80 ? "green" : dimension.score >= 50 ? "yellow" : "red"}>{dimension.score}</strong></div>
              <div className="progress"><i style={{ width: `${dimension.score}%` }} /></div>
              <p>{dimension.explanation}</p>
              {dimension.evidence.slice(0, 2).map((item) => <small key={item}>Evidence: {item}</small>)}
            </article>
          ))}
        </div>
      </section>
      <section className="panel requirements-panel">
        <div className="panel-header"><div><p className="eyebrow-small">Requirement map</p><h2>Evidence and gaps</h2></div></div>
        <div className="requirement-list">
          {report.requirements.map((requirement) => (
            <article key={requirement.requirement} className={`requirement ${requirement.status}`}>
              <div className="requirement-status">{requirement.status === "green" ? <Check size={15} /> : requirement.status === "yellow" ? "!" : "×"}</div>
              <div><h3>{requirement.requirement}</h3><p>{requirement.explanation}</p><small>{requirement.evidence}</small></div>
              <span className={`tag ${requirement.status}`}>{requirement.status}</span>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

function RoadmapView({ report }: { report: Report }) {
  return (
    <div className="page">
      <header className="page-header"><div><p className="breadcrumb">Career roadmap</p><h1>Skill gap intelligence</h1></div></header>
      {report.skill_gaps.length === 0 ? (
        <section className="panel empty-state"><h3>No major skill gaps detected</h3><p>Your resume has explicit or contextual evidence for the detected requirements.</p></section>
      ) : (
        <div className="roadmap-list">
          {report.skill_gaps.map((gap, index) => (
            <article className="roadmap-card" key={gap.skill}>
              <div className="roadmap-index">{String(index + 1).padStart(2, "0")}</div>
              <div className="roadmap-main">
                <div className="roadmap-title"><div><h2>{gap.skill}</h2><span className={`tag ${gap.priority === "essential" ? "red" : "yellow"}`}>{gap.priority}</span></div><span className={`tag ${gap.status}`}>{gap.status}</span></div>
                <p><strong>Why it matters</strong>{gap.why_needed}</p>
                <p><strong>Learning effort</strong>{gap.difficulty}</p>
                <div className="roadmap-columns">
                  <div><h3>Practice projects</h3>{gap.projects.map((project) => <span key={project}>{project}</span>)}</div>
                  <div><h3>Free resources</h3>{gap.resources.map((resource) => <span key={resource}>{resource}</span>)}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function EditorView({ report, setToast }: { report: Report; setToast: (value: string) => void }) {
  const [rewrites, setRewrites] = useState<Rewrite[]>(report.rewrite_suggestions);

  function update(index: number, patch: Partial<Rewrite>) {
    setRewrites((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, ...patch } : item));
  }

  return (
    <div className="page">
      <header className="page-header"><div><p className="breadcrumb">Resume editor</p><h1>Personalized improvements</h1></div><button className="button primary" onClick={() => setToast("Suggestions saved locally")}>Save version</button></header>
      <div className="editor-list">
        {rewrites.map((rewrite, index) => (
          <article className="editor-card" key={`${rewrite.section}-${index}`}>
            <header><div><span className="edit-icon"><FileText size={17} /></span><div><p>{rewrite.section}</p><h2>Impact rewrite</h2></div></div><span className="pending-label">{rewrite.status || "pending"}</span></header>
            <div className="comparison">
              <label><span>Before</span><textarea value={rewrite.before} onChange={(event) => update(index, { before: event.target.value, status: "edited" })} /></label>
              <div className="comparison-arrow"><ArrowRight size={18} /></div>
              <label><span>After</span><textarea className="after" value={rewrite.after} onChange={(event) => update(index, { after: event.target.value, status: "edited" })} /></label>
            </div>
            <footer><p><strong>Why improve it:</strong> {rewrite.reason}</p><div><button className="button ghost" onClick={() => update(index, { status: "rejected" })}>Reject</button><button className="button primary" onClick={() => update(index, { status: "accepted" })}><Check size={16} /> Accept</button></div></footer>
          </article>
        ))}
      </div>
    </div>
  );
}
