from __future__ import annotations

import re

WEIGHTS = {
    "Technical competency": 25,
    "Experience relevance": 20,
    "Project relevance": 15,
    "Required tools and technologies": 12,
    "Educational eligibility": 8,
    "Domain knowledge": 8,
    "Practical implementation": 7,
    "Communication and soft skills": 5,
}

COMMON_SKILLS = [
    "python", "javascript", "typescript", "react", "next.js", "node.js", "fastapi",
    "django", "flask", "sql", "postgresql", "mysql", "mongodb", "redis",
    "docker", "kubernetes", "aws", "azure", "gcp", "git", "linux",
    "machine learning", "deep learning", "tensorflow", "pytorch", "pandas",
    "numpy", "scikit-learn", "nlp", "rest api", "graphql", "ci/cd",
]


def tokenize(text: str) -> set[str]:
    lowered = text.lower()
    found = set()
    for skill in COMMON_SKILLS:
        if re.search(rf"(?<![a-z0-9]){re.escape(skill)}(?![a-z0-9])", lowered):
            found.add(skill)
    return found


def sentence_evidence(text: str, terms: set[str]) -> list[str]:
    evidence = []
    for line in re.split(r"[\n.;]", text):
        cleaned = " ".join(line.strip().split())
        if cleaned and terms & tokenize(cleaned):
            evidence.append(cleaned[:220])
        if len(evidence) == 4:
            break
    return evidence


def score_resume(resume: str, job: str) -> tuple[dict[str, dict], list[str], int]:
    resume_skills = tokenize(resume)
    job_skills = tokenize(job)
    overlap = resume_skills & job_skills
    missing = sorted(job_skills - resume_skills)

    job_lower = job.lower()
    resume_lower = resume.lower()
    overlap_ratio = len(overlap) / max(len(job_skills), 1)
    skill_score = round(min(100, overlap_ratio * 100))

    experience_terms = ["experience", "worked", "developed", "led", "implemented", "built", "owned"]
    project_terms = ["project", "built", "developed", "created", "deployed"]
    communication_terms = ["communication", "collaboration", "team", "leadership", "stakeholder"]
    education_terms = ["bachelor", "master", "degree", "b.tech", "computer science", "engineering"]
    practical_terms = ["implemented", "built", "developed", "deployed", "api", "database"]
    domain_terms = ["domain", "healthcare", "finance", "ecommerce", "fintech", "education"]

    def term_score(resume_text: str, terms: list[str]) -> int:
        matches = sum(1 for term in terms if term in resume_text)
        return round(min(100, (matches / max(min(len(terms), 5), 1)) * 100))

    scores = {
        "Technical competency": skill_score,
        "Experience relevance": term_score(resume_lower, experience_terms),
        "Project relevance": term_score(resume_lower, project_terms),
        "Required tools and technologies": skill_score,
        "Educational eligibility": term_score(resume_lower, education_terms),
        "Domain knowledge": term_score(resume_lower, domain_terms),
        "Practical implementation": term_score(resume_lower, practical_terms),
        "Communication and soft skills": term_score(resume_lower, communication_terms),
    }

    if len(resume_lower) < 120:
        for key in scores:
            scores[key] = min(scores[key], 35)

    dimensions = {}
    for name, weight in WEIGHTS.items():
        score = scores[name]
        evidence = sentence_evidence(resume, resume_skills if resume_skills else tokenize(name))
        missing = sorted(job_skills - resume_skills)
        if not evidence:
            evidence = ["No strongly matching resume evidence was detected for this dimension."]
        dimensions[name] = {
            "name": name,
            "score": score,
            "weight": weight,
            "explanation": f"This dimension contributes {weight}% of the total score and reflects the evidence found in the supplied resume.",
            "evidence": evidence[:4],
            "missing": missing[:5],
            "recommendations": [
                "Add only truthful evidence for the specific requirement.",
                "Move measurable, role-relevant achievements higher in the resume.",
            ],
        }

    overall = round(sum(dimensions[name]["score"] * weight for name, weight in WEIGHTS.items()) / 100)
    return dimensions, missing, overall
