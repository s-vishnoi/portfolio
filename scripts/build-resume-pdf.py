#!/usr/bin/env python3
"""Build the one-page portfolio resume PDF."""

from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "site" / "Samvardhan-Vishnoi-Resume.pdf"
INK = HexColor("#171717")
LINK = HexColor("#174f86")


def link(label: str, url: str) -> str:
    return f'<link href="{url}" color="{LINK.hexval()}"><u>{label}</u></link>'


styles = getSampleStyleSheet()
title = ParagraphStyle(
    "Title", parent=styles["Title"], fontName="Helvetica-Bold", fontSize=24,
    leading=26, textColor=INK, alignment=TA_LEFT, spaceAfter=7,
)
tagline = ParagraphStyle(
    "Tagline", parent=styles["Normal"], fontName="Helvetica", fontSize=10.5,
    leading=12.5, textColor=INK, spaceAfter=4,
)
contact = ParagraphStyle(
    "Contact", parent=tagline, fontSize=9.2, leading=11, spaceAfter=7,
)
section = ParagraphStyle(
    "Section", parent=styles["Heading2"], fontName="Helvetica-Bold", fontSize=14,
    leading=16, textColor=INK, spaceBefore=6, spaceAfter=4,
)
role = ParagraphStyle(
    "Role", parent=styles["Heading3"], fontName="Helvetica-Bold", fontSize=9.7,
    leading=11.5, textColor=INK, spaceBefore=4.5, spaceAfter=2,
)
bullet = ParagraphStyle(
    "Bullet", parent=styles["Normal"], fontName="Helvetica", fontSize=8.8,
    leading=10.65, textColor=INK, leftIndent=14, firstLineIndent=-8,
    bulletIndent=2, spaceAfter=1.8,
)
body = ParagraphStyle(
    "Body", parent=styles["Normal"], fontName="Helvetica", fontSize=8.8,
    leading=10.65, textColor=INK, spaceAfter=3,
)


story = [
    Paragraph("Samvardhan Vishnoi", title),
    Paragraph("Applied data scientist · Bayesian modeling · Forecasting", tagline),
    Paragraph(
        f'{link("svishnoi@u.northwestern.edu", "mailto:svishnoi@u.northwestern.edu")} · '
        f'{link("vishnoi.site", "https://vishnoi.site")} · '
        f'{link("GitHub", "https://github.com/s-vishnoi")} · '
        f'{link("LinkedIn", "https://www.linkedin.com/in/samvardhan-vishnoi/")}',
        contact,
    ),
    Paragraph("Experience", section),
    Paragraph("Northwestern University · Doctoral Research · 2022–2026", role),
    Paragraph("• Built and validated a 35-year analytical dataset spanning 50 million events and 20,000 agencies, making inconsistent reporting usable for longitudinal measurement and forecasting.", bullet),
    Paragraph("• Developed and compared 23 Bayesian hierarchical models in Stan to recover missing reports and forecast trends across 344 metro areas, improving held-out accuracy by approximately 20% over FBI baselines.", bullet),
    Paragraph(f'• Translated the modeling work into decision-ready visualizations, reproducible {link("code", "https://github.com/s-vishnoi/us-metropolitan-murder-rates")}, and two manuscripts, including research under review at <i>Nature Cities</i>.', bullet),
    Paragraph("Max Planck Institute for Demographic Research · Visiting Data Scientist · 2023–Present", role),
    Paragraph("• Co-led an international research team and built Python/SQL pipelines that converted 47 million publication records into longitudinal researcher profiles across 183 countries.", bullet),
    Paragraph("• Designed representation, retention, and migration metrics, then built and validated multi-horizon forecasts to identify where progress was stalling and project trends through 2040.", bullet),
    Paragraph(f'• Communicated findings through stakeholder-ready visualizations and a {link("manuscript", "https://vishnoi.site/wp-2026-019.pdf")} under review at <i>Nature Human Behaviour</i>.', bullet),
    Paragraph("Northwestern Research Computing and Data Services · Data Science Consultant · 2023–2026", role),
    Paragraph("• Led 15 end-to-end data science engagements, translating ambiguous research questions into scoped analyses, reproducible workflows, and actionable recommendations.", bullet),
    Paragraph("• Standardized intake and project scoping to cut the average consultation cycle from roughly four weeks to two, while mentoring researchers on model selection, validation, and interpretation.", bullet),
    Paragraph(f'• Designed and delivered Northwestern IT’s first Bayesian regression workshop to 30+ research faculty, turning advanced statistical methods into an accessible, reusable {link("Stan workflow", "https://github.com/nuitrcs/bayesian_inference_stan")}.', bullet),
    Paragraph("University of Amsterdam · Machine Learning Intern · 2024", role),
    Paragraph("• Fine-tuned and evaluated Llama models on 500,000 tweets to classify political narratives, while co-designing the annotation framework used to create reliable training labels.", bullet),
    Paragraph("Projects", section),
    Paragraph(f'{link("Bayesian Marketing Mix Modeling", "https://github.com/s-vishnoi/bayesian-marketing-mix-modeling/blob/main/bayesian_mmm_workshop.ipynb")} · Built a PyMC model with channel-level adstock and saturation, validated performance on 26 held-out weeks, and translated posterior estimates into alternative media-budget allocations.', body),
    Paragraph(f'{link("Chicago Bike Safety Map", "https://s-vishnoi.github.io/chicago-bikeability-map/")} · Built and deployed an interactive safety map with a weekly pipeline integrating crash, neighborhood, and street-network data. {link("Code", "https://github.com/s-vishnoi/chicago-bikeability-map")}.', body),
    Paragraph("Education and tools", section),
    Paragraph("Northwestern University · Ph.D. in Physics, expected December 2026 · M.S. in Physics, 2023", body),
    Paragraph("Python, SQL, Stan, PyMC, Slurm · Bayesian inference, hierarchical modeling, time-series forecasting, survival analysis, model validation", body),
]


doc = SimpleDocTemplate(
    str(OUTPUT), pagesize=letter,
    rightMargin=0.50 * inch, leftMargin=0.50 * inch,
    topMargin=0.45 * inch, bottomMargin=0.40 * inch,
    title="Samvardhan Vishnoi Resume", author="Samvardhan Vishnoi",
)
doc.build(story)
print(OUTPUT)
