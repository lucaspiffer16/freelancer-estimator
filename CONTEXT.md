# Freelance Estimator

Offline-first tool for freelancers to estimate effort, risk, and pricing for projects.

## Language

**Project**:
A freelance job being estimated, with a name, client, and optional category.
_Avoid_: Job, contract, gig

**Client**:
The person or organization requesting the project.
_Avoid_: Customer, buyer, account

**Feature**:
A discrete unit of work within a project estimate. Each feature has a name, estimated hours, and complexity rating.
_Avoid_: Task, item, module

**Estimate**:
The calculated result for a project's features — includes hours, buffer, base value, contingency, and recommended value.
_Avoid_: Quote, budget, proposal

**EstimateVersion**:
A saved snapshot of an estimate. A project can have multiple versions over time as estimates are refined.
_Avoid_: Revision, draft

**RiskLevel**:
The overall risk assessment for a project: low, medium, high, or critical. Derived from risk factor responses. Drives the buffer percentage applied to total hours — each level maps to a specific RiskBuffer.
_Avoid_: Risk grade, risk score

**RiskBuffer**:
The percentage margin added to total estimated hours, determined by the project's RiskLevel. Configurable per level: low=5%, medium=15%, high=25%, critical=40%. Replaces a flat buffer with a risk-scaled one.
_Avoid_: Risk margin, buffer rate, contingency buffer

**Complexity**:
The difficulty rating for a single feature: low, medium, or high. Used to apply complexity multipliers in the calculation.

**RiskFactor**:
A dimension that feeds into the risk assessment. The four factors are: scope clarity, technology familiarity, deadline pressure, and client relationship. Each rated 1-5 on a color-coded slider (green=low, red=high).
_Avoid_: Risk criteria, risk dimension

**Currency**:
The monetary unit for a project's estimate values. Set per-project at creation time (not globally). Supported: USD, EUR, GBP, BRL.
_Avoid_: Default currency, global currency

**SpacingToken**:
Semantic spacing constants (xs, sm, md, lg, xl, xxl) defined in `src/constants/theme.ts`. All screens must use these instead of literal values to maintain visual consistency.
_Avoid_: Hardcoded pixels, magic numbers
