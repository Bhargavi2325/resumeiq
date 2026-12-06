export type Report = {
  analysis_id?: number;
  overall_score: number;
  readiness: string;
  executive_summary: string;
  dimensions: Dimension[];
  requirements: Requirement[];
  rewrite_suggestions: Rewrite[];
  skill_gaps: SkillGap[];
  projects: Project[];
  recruiter: Recruiter;
  application_strategy: string[];
  missing_requirements: string[];
};

export type Dimension = {
  name: string;
  score: number;
  weight: number;
  explanation: string;
  evidence: string[];
  missing: string[];
  recommendations: string[];
};

export type Requirement = {
  requirement: string;
  status: "green" | "yellow" | "red";
  evidence: string;
  explanation: string;
  improvement: string;
};

export type Rewrite = {
  section: string;
  before: string;
  after: string;
  reason: string;
  status?: "pending" | "accepted" | "rejected" | "edited";
};

export type SkillGap = {
  skill: string;
  priority: "essential" | "important" | "optional";
  status: "green" | "yellow" | "red";
  why_needed: string;
  difficulty: string;
  projects: string[];
  resources: string[];
};

export type Project = {
  name: string;
  relevance: number;
  demonstrates: string[];
  missing: string[];
  improvement: string;
};

export type Recruiter = {
  first_impression: string;
  strongest_selling_points: string[];
  biggest_concerns: string[];
  potential_rejection_reasons: string[];
  recruiter_questions: string[];
  interview_questions: string[];
  clarification_areas: string[];
  recommendation: string;
  disclaimer: string;
};

export type AnalysisSummary = {
  id: number;
  title: string;
  compatibility_score: number;
  original_filename: string;
  created_at: string;
};
