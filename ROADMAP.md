# Roadmap

What is planned for Tickety. Day-to-day progress is on the [public project board](https://github.com/users/josesanchis16/projects/1); issues labelled `partial` are half done.

This is a personal project: there are no dates, and plans may change. Want to help? See [CONTRIBUTING.md](CONTRIBUTING.md).

## Path to 1.0

| Phase | Content |
|---|---|
| 0. Foundations | Docker, CI, quality tooling, basic sign-in, translations |
| 1. Core | Projects, members, statuses, tasks, comments, activity, board and list |
| 2. Authentication | Email codes, two-factor, OAuth, sessions, security log, recovery commands |
| 3. Time tracking | Timer, manual entries, weekly timesheet, reports, CSV, period locking (release 0.5) |
| 4. Platform | Attachments with credits, notifications, real time, public API with OpenAPI and tokens |
| 5. Extensibility | Plugins, plugin SDK, webhooks |
| 6. Release | Production setup, backups, end-to-end tests, accessibility, documentation (release 1.0) |

## After 1.0

Ideas that are not part of 1.0. Nothing here is promised.

### Planned for 1.x

- **Accounts and teams:** passkeys, teams, working calendar
- **Projects and tasks:** custom fields, sprints, budgets, dependencies, task templates, required fields on status changes, calendar view
- **Reports and search:** shareable report, burndown and velocity, advanced search, daily or weekly digest, usage statistics
- **Platform:** storage quotas, installation without Docker or containers
- **Integrations:** Git, ICS calendar, n8n node

### Later (2.x and beyond)

- **Accounts:** single sign-on (OIDC or SAML), leave tracking
- **Projects and tasks:** recurring tasks, automations, timeline and Gantt, date recalculation from dependencies, changing a project key
- **Time tracking:** idle detection, browser extension, offline timer
- **Collaboration:** reply by email, push notifications, client portal, public forms, file versions, antivirus
- **Reports and data:** query language, capacity, scheduled reports, import from Trello, Jira or Redmine
- **Platform:** multiple workspaces, hosted service, mobile app, TypeScript SDK, OAuth provider, MySQL and MariaDB, Helm chart, local AI assistant, community translations

## Plugins, billing and marketplace

Tickety is and stays free and open source ([AGPL-3.0-or-later](LICENSE)). The core is complete on its own: no 1.0 feature will move behind a paywall, and an installation never depends on a marketplace to work. Some plugins may be paid.

### Billing plugin

- **1.x:** clients, invoicing from tracked time, manual lines and expenses, taxes and withholdings, numbering series, invoice states, corrective invoices, PDF, sending and client links, payments and due dates, quotes, billing reports, Verifactu compliance (Spain)
- **Later:** electronic invoicing, online payment, recurring invoices, multiple currencies, accounting and payroll exports

Until Verifactu support is finished, the billing plugin will not be suitable for legal invoicing in Spain.

### Marketplace

- **1.x:** plugin catalog and browsing screen, plugin pages with permissions and compatibility, license terms for paid products
- **Later:** installing plugins from the catalog or a ZIP, author accounts and sales, review and reporting, payments and taxes, ratings, project templates
