from __future__ import annotations

import re

from ..core.scoring import sentence_evidence, score_resume, tokenize
from ..schemas import Report
from .ai import analyze_with_llm


def _project_names(resume: str) -> list[str]:
    names = []
    for line in resume.splitlines():
        cleaned = line.strip(" -*#")
        if len(cleaned) > 3 and (cleaned.lower().startswith(("project", "built", "developed")) or "|" in cleaned):
            names.append(cleaned[:80])
    return names[:6]


def deterministic_report(resume: str, job: str) -> dict:
    dimensions, missing, overall = score_resume(resume, job)
    resume_skills = tokenize(resume)
    job_skills = tokenize(job)

    requirements = []
    for skill in sorted(job_skills):
        status = "green" if skill in resume_skills else "red"
        evidence = sentence_evidence(resume, {skill})
        requirements.append({
            "requirement": skill,
            "status": status,
            "evidence": evidence[0] if evidence else "No supporting resume evidence found.",
            "explanation": "Demonstrated explicitly or with supporting evidence." if status == "green"
            else "The resume does not demonstrate this requirement.",
            "improvement": f"Add truthful, measurable evidence of {skill} only if you have used it."
            if status == "red" else "Strengthen the result, scale, and ownership details.",
        })

    projects = []
    for name in _project_names(resume):
        overlap = sorted(resume_skills & job_skills)
        projects.append({
            "name": name,
            "relevance": min(100, 45 + len(overlap) * 8),
            "demonstrates": overlap[:5],
            "missing": missing[:4],
            "improvement": "Quantify the outcome, explain your technical decisions, and link the implementation to job requirements.",
        })

    if not projects:
        projects.append({
            "name": "Project evidence",
            "relevance": 35,
            "demonstrates": sorted(resume_skills & job_skills)[:5],
            "missing": missing[:4],
            "improvement": "Add named projects with your role, architecture, technologies, challenges, and measurable outcomes.",
        })

    if overall >= 80:
        readiness = "Ready to apply"
        recommendation = "Strong candidate"
    elif overall >= 60:
        readiness = "Competitive with improvements"
        recommendation = "Competitive candidate with improvements"
    elif overall >= 40:
        readiness = "Upskilling recommended"
        recommendation = "Potential candidate requiring upskilling"
    else:
        readiness = "Weak match"
        recommendation = "Currently weak match"

    gap_items = []
    for skill in missing[:12]:
        gap_items.append({
            "skill": skill,
            "priority": "essential" if skill in ("python", "sql", "aws", "react", "javascript", "typescript") else "important",
            "status": "red",
            "why_needed": f"{skill.title()} appears in the target role and could be used to complete core responsibilities.",
            "difficulty": "Medium - build one small project and document the implementation.",
            "projects": [f"Create a portfolio project that uses {skill} to solve a job-relevant problem."],
            "resources": ["Official documentation", "MDN/official product learning paths", "FreeCodeCamp or project-based courses"],
        })

    rewrites = []
    weak_sentences = [
        line.strip(" -*")
        for line in resume.splitlines()
        if line.strip(" -*") and len(line.strip(" -*")) < 180
    ]
    for line in weak_sentences[:3]:
        if re.search(r"\b(responsible|worked|helped|created|built)\b", line, re.I):
            after = line
            if line.endswith("."):
                after = line
            else:
                after = line + "."
            rewrites.append({
                "section": "Experience or project",
                "before": line,
                "after": after.replace("Responsible for", "Led").replace("Worked on", "Built"),
                "reason": "Use active ownership language and add measurable impact if accurate.",
            })

    if not rewrites:
        rewrites.append({
            "section": "Professional summary",
            "before": "Add a concise summary tailored to the target role.",
            "after": "Add a two-to-three sentence summary covering relevant scope, strongest evidence, and target role impact.",
            "reason": "The extracted resume did not contain enough strong rewrite candidates.",
        })

    return {
        "overall_score": overall,
        "readiness": readiness,
        "executive_summary": (
            f"The resume demonstrates {len(resume_skills & job_skills)} relevant skills and lacks "
            f"explicit evidence for {len(missing)} detected skills. This is a transparent evidence-based estimate."
        ),
        "dimensions": list(dimensions.values()),
        "requirements": requirements,
        "rewrite_suggestions": rewrites,
        "skill_gaps": gap_items,
        "projects": projects,
        "recruiter": {
            "first_impression": "The simulation is based on the supplied document text, not a real recruiter decision.",
            "strongest_selling_points": sorted(resume_skills & job_skills)[:5],
            "biggest_concerns": missing[:5],
            "potential_rejection_reasons": (
                ["Missing evidence for essential requirements", "Project and impact details are too vague"]
                if missing else ["No major detected evidence gap"]
            ),
            "recruiter_questions": [
                "Can you describe your most relevant project end to end?",
                "What measurable impact did your work produce?",
            ],
            "interview_questions": [
                f"How have you applied {skill} in production or a project?" for skill in sorted(job_skills)[:4]
            ],
            "clarification_areas": missing[:5],
            "recommendation": recommendation,
            "disclaimer": "AI simulation only; not an actual hiring decision.",
        },
        "application_strategy": [
            "Prioritize explicitly demonstrated requirements in the top half of the resume.",
            "Quantify outcomes and ownership with truthful metrics.",
            "Resolve the highest-priority skill gaps before applying.",
            "Prepare project walkthroughs that map architecture, tradeoffs, and results.",
            "Tailor the summary and top project entries to this specific role.",
        ],
        "missing_requirements": missing,
    }


def generate_report(resume: str, job: str) -> Report:
    fallback = deterministic_report(resume, job)
    llm = analyze_with_llm(resume, job)
    if llm:
        fallback["executive_summary"] = llm.get("executive_summary", fallback["executive_summary"])
        if isinstance(llm.get("rewrite_suggestions"), list):
            fallback["rewrite_suggestions"] = llm["rewrite_suggestions"] + fallback["rewrite_suggestions"][:2]
        if isinstance(llm.get("skill_gaps"), list):
            fallback["skill_gaps"] = llm["skill_gaps"][:12]
        if isinstance(llm.get("application_strategy"), list):
            fallback["application_strategy"] = llm["application_strategy"][:8]
        if isinstance(llm.get("recruiter"), dict):
            fallback["recruiter"].update(llm["recruiter"])
        if isinstance(llm.get("projects"), list):
            fallback["projects"] = llm["projects"][:10]
        if isinstance(llm.get("requirements"), list):
            fallback["requirements"] = llm["requirements"][:40]
        if isinstance(llm.get("missing_requirements"), list):
            fallback["missing_requirements"] = llm["missing_requirements"][:20]
    return Report.model_validate(fallback)
