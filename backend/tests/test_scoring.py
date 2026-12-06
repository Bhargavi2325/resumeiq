from app.core.scoring import score_resume


def test_scoring_returns_weighted_overall_score():
    resume = """
    Python React FastAPI PostgreSQL Docker
    Built a REST API project and deployed it with Docker.
    Bachelor of Science in Computer Science.
    """
    job = "Python React FastAPI PostgreSQL Docker AWS Kubernetes"

    dimensions, missing, overall = score_resume(resume, job)

    assert 0 <= overall <= 100
    assert set(dimensions) == {
        "Technical competency",
        "Experience relevance",
        "Project relevance",
        "Required tools and technologies",
        "Educational eligibility",
        "Domain knowledge",
        "Practical implementation",
        "Communication and soft skills",
    }
    assert "aws" in missing
