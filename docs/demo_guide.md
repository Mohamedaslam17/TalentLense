# TalentLense Demo Guide

This guide provides the optimal flow for demonstrating TalentLense to executive stakeholders and technical decision-makers.

## Recommended Demo Flow
1. **L&D Administrator Walkthrough**: Showcase the global enterprise dashboards, bootcamp creation, and batch management to highlight scale.
2. **Trainer Walkthrough**: Demonstrate how trainers seamlessly configure assessments and enter marks/feedback without overhead.
3. **Trainee Walkthrough**: Show the individualized performance and intelligence dashboard that a trainee sees.
4. **Talent Intelligence & Reports**: Log back in as an Executive/Manager to showcase the automated Project Readiness rules and the comprehensive Report Hub.

## Suggested Login Roles
Since the application uses a mock authentication simulator, simply use the "Simulate Login" screen to switch roles:
- **L&D / Admin**: Use `Admin User` (Simulated)
- **Trainer**: Select `Arjun Sharma` (Python / SQL specialist)
- **Trainee**: Select `Aarav Patel` or `Priya Singh` to show active assessment data.

## Key Screens to Present
1. **Executive Report Hub**: The unified entry point for all reporting, specifically highlighting the "Organizational Health" metric and "Project Readiness" distribution.
2. **Trainer Dashboard**: Highlights the Assessment Completion Timeline, keeping trainers accountable.
3. **Assessment Entry Grid**: The robust table where trainers input scores and structured feedback for an entire batch at once.
4. **Trainee Profile (Talent Intelligence Tab)**: The crown jewel of the platform—demonstrate how raw scores are deterministically translated into `Project Ready` statuses, `Domain Recommendations`, and high-priority `Learning Recommendations` backed by explicit evidence.

## Key Business Value Propositions
- **Decoupled Architecture**: Highly scalable FastAPI backend with a lightweight Vanilla JS Single Page Application (SPA). No bloated frameworks.
- **Explainable Intelligence**: No black-box AI. All intelligence is driven by configurable JSON rule engines (`intelligence_rules.json`), ensuring every decision has a clear audit trail.
- **Enterprise Design Language**: Uses Microsoft Fluent design patterns for an immediately familiar, high-trust Azure Portal-like experience.

## End-to-End Workflow Explanation
1. **Master Data**: L&D configures Bootcamps, Batches, and assigns Trainees and Trainers.
2. **Assessments**: Trainers configure assessments linked strictly to their assigned modules.
3. **Analytics (Phase 4)**: The `analytics_service.py` calculates overall percentages, highest/lowest scores, and grades.
4. **Intelligence (Phase 5)**: The `talent_intelligence_service.py` maps those analytics to configurable business rules, surfacing Domain Recommendations and Readiness states.
5. **Reporting (Phase 6)**: The `report_service.py` aggregates all this data into clean, exportable UI layouts for every level of the organization.
