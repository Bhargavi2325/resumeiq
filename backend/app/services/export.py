from io import BytesIO

from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer


def report_pdf(report: dict) -> bytes:
    output = BytesIO()
    doc = SimpleDocTemplate(output, pagesize=A4)
    styles = getSampleStyleSheet()
    story = [
        Paragraph("ResumeIQ Analysis Report", styles["Title"]),
        Spacer(1, 12),
        Paragraph(f"Compatibility score: {report['overall_score']} / 100", styles["Heading2"]),
        Paragraph(report["executive_summary"], styles["BodyText"]),
        Spacer(1, 12),
        Paragraph("Application strategy", styles["Heading2"]),
    ]
    for item in report["application_strategy"]:
        story.append(Paragraph(f"- {item}", styles["BodyText"]))
    story.append(Spacer(1, 12))
    story.append(Paragraph("Skill gaps", styles["Heading2"]))
    for item in report["skill_gaps"]:
        story.append(Paragraph(f"{item['skill']} - {item['priority']}", styles["Heading3"]))
        story.append(Paragraph(item["why_needed"], styles["BodyText"]))
    doc.build(story)
    return output.getvalue()
