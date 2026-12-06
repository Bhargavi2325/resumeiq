from app.services.analysis import deterministic_report


def test_report_contains_all_required_sections():
    resume = "Python developer with FastAPI, PostgreSQL, Docker, and React projects."
    job = "Python FastAPI React PostgreSQL AWS Kubernetes"

    report = deterministic_report(resume, job)

    assert "overall_score" in report
    assert report["dimensions"]
    assert report["requirements"]
    assert report["recruiter"]["disclaimer"]
    assert report["application_strategy"]
