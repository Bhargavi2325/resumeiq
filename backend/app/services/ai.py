from __future__ import annotations

import json
from typing import Any

from openai import OpenAI

from ..core.config import settings


def analyze_with_llm(resume: str, job: str) -> dict[str, Any] | None:
    if not settings.openai_api_key:
        return None
    client = OpenAI(api_key=settings.openai_api_key)
    prompt = (
        "Act as an experienced technical recruiter. Analyze the resume against the job description. "
        "Use only supplied evidence; never invent candidate experience. "
        "Return JSON with these keys: executive_summary, requirements, rewrite_suggestions, "
        "skill_gaps, projects, recruiter, application_strategy, missing_requirements. "
        "Keep explanations specific and actionable.\n\n"
        f"RESUME:\n{resume[:12000]}\n\nJOB DESCRIPTION:\n{job[:8000]}"
    )
    response = client.chat.completions.create(
        model=settings.openai_model,
        messages=[
            {"role": "system", "content": "Return valid JSON only. Preserve uncertainty and evidence."},
            {"role": "user", "content": prompt},
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
    )
    content = response.choices[0].message.content
    return json.loads(content)
