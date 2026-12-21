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
    "Role", parent=styles["Heading3"], fontName="Helvetica-Bold", fontSize=10.3,
    leading=11.5, textColor=INK, spaceBefore=4.5, spaceAfter=2,
)
bullet = ParagraphStyle(
    "Bullet", parent=styles["Normal"], fontName="Helvetica", fontSize=9.8,
    leading=12.2, textColor=INK, leftIndent=14, firstLineIndent=-8,
    bulletIndent=2, spaceAfter=1.8,
)
body = ParagraphStyle(
    "Body", parent=styles["Normal"], fontName="Helvetica", fontSize=9.8,
    leading=12.2, textColor=INK, spaceAfter=3,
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
    Paragraph(f'• Used urban scaling laws to estimate how arrest counts vary with population. A hierarchical Bayesian model let cities with sparse records draw on other years and similar cities.', bullet),
    Paragraph(f'• Compared 23 models in Stan across 344 metro areas. Withheld known reports to test recovery and improved accuracy by about 20% over FBI baselines.', bullet),
    Paragraph(f'• Built the {link("U.S. Arrest Atlas", "https://s-vishnoi.github.io/agency-missingness/")} to show gaps in agency reporting. Published {link("code", "https://github.com/s-vishnoi/us-metropolitan-murder-rates")} for a companion study of 60 years of homicide trends under review at <i>Nature Cities</i>.', bullet),
    Paragraph("Max Planck Institute for Demographic Research · Visiting Data Scientist · 2023–Present", role),
    Paragraph(f'• Co-led a study of gender parity across 183 countries. Linked 47 million publications by author to estimate career entry and exit from publication dates and infer migration from affiliation changes.', bullet),
    Paragraph(f'• Used survival analysis to account for researchers whose careers were still in progress. Tested forecasts at different time horizons to project representation through 2040.', bullet),
    Paragraph(f'• Co-first author of a {link("working paper", "https://vishnoi.site/wp-2026-019.pdf")} showing that global progress toward gender parity in science is slowing. Under review at <i>Nature Human Behaviour</i>.', bullet),
    Paragraph("Northwestern Research Computing and Data Services · Data Science Consultant · 2023–2026", role),
    Paragraph(f'• Led 15 projects, including aligning clinical images to account for patient movement and mapping mental health calls by Chicago ward. Promoted to Core Consultant in August 2025.', bullet),
    Paragraph(f'• Cut average turnaround from four weeks to two by agreeing on the research question and how to test the answer at the first meeting.', bullet),
    Paragraph(f'• Designed Northwestern IT’s first {link("Bayesian regression workshop", "https://github.com/nuitrcs/bayesian_inference_stan/blob/main/stan_workshop.ipynb")} and taught it to 30+ faculty in 2024 and 2025.', bullet),
    Paragraph("University of Amsterdam · Machine Learning Intern · 2024", role),
    Paragraph(f'• Co-wrote guidelines for identifying the same political narrative across differently worded tweets. Fine-tuned and evaluated Llama on 500,000 tweets about the period leading up to January 6, 2021.', bullet),
    Paragraph("Projects", section),
    Paragraph(f'{link("Bayesian Marketing Mix Modeling", "https://github.com/s-vishnoi/bayesian-marketing-mix-modeling/blob/main/bayesian_mmm_workshop.ipynb")} · Used simulated sales to check a proposed ad budget. The model cut weekly forecast error by $540 but credited YouTube with $4,600 too much revenue per week.', body),
    Paragraph(f'{link("Chicago Bike Safety Map", "https://s-vishnoi.github.io/chicago-bikeability-map/")} · Gave every community area equal space on the map so riders can compare injuries and bike lanes even in small neighborhoods. {link("Code", "https://github.com/s-vishnoi/chicago-bikeability-map")}.', body),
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
