# Aqua ERP — Portfolio Showcase

A multi-company enterprise resource planning application for seafood processing and export operations, covering the journey from raw material purchase to production, cold storage and sales.

**Portfolio preview:** approved design screenshots use sample data. This public repository is a product overview, not the production source repository or a live transaction system. An authorized demonstration can be arranged privately.

## Workflow

Purchase & arrival → Quality control → Pre-processing → Production → Cold storage → Sales & export

## Implemented application areas

| Area | Representative functionality |
| --- | --- |
| Purchase | Bookings, arrivals, lot tracking, bills, payments, supplier and vehicle masters |
| Quality control | Raw material analysis, antibiotic reports, lab reports, traceability |
| Pre-processing | Receiving, de-heading, grading, value addition |
| Production | Soaking and freezing |
| Cold store | Daily inward, approvals, stock search, stock out, inter-branch transfer |
| Sales | Sales order lists, buyers, consignees, banks, clearing agent status |
| Administration | User listing, role management, sign-in, navigation |

The dashboard figures shown below are illustrative. Full accounts, HR, inventory, export documentation, analytics and help desk extensions are outside the current source snapshot.

## Architecture and design

- React 19 and TypeScript single-page frontend with shared forms, data tables and reusable UI components.
- FastAPI backend with parameterized MySQL queries and modular routers.
- Central administrative database and separate tenant databases; tenant context is derived from authenticated requests.
- Role-based navigation and backend authorization; configuration supplied through environment variables.
- Consistent module colors, responsive layouts, searchable navigation and structured multi-step entry forms.
- Backend unit tests use a fake database; deployment requires a reachable, separately configured database.

## Screens

### Sign-in and landing
![Aqua ERP landing and sign-in](01-landing-sign-in.png)

### Operational dashboard — sample data
![Dashboard](02-dashboard.png)

### Purchase booking list
![Purchase booking list](03-purchase-booking-list.png)

### Raw material arrival — multi-step entry
![New arrival form](04-entry-form.png)

### Search across screens
![Screen search](05-screen-search.png)

### Mobile experience

| Sign-in | Dashboard |
| --- | --- |
| ![Mobile sign-in](06-landing-phone.png) | ![Mobile dashboard](07-dashboard-phone.png) |

## Demonstration

Contact the portfolio owner to arrange an authorized walkthrough. No production credentials, customer data, or database exports are included in this showcase.


## Verification

Backend: 168 unit tests passed on Python 3.12. Frontend: CI-mode production compilation succeeded; dependency and tooling notices were present.
