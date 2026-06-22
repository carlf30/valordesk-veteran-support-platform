# ValorDesk — Anonymous Veteran Support Ticket Platform

ValorDesk is a front-end portfolio prototype for an anonymous veteran health advocacy platform. It lets veterans, service members, or advocates submit mental health, general health, medication, housing/social support, or VA-navigation concerns through a support-ticket-style interface.

The project is designed to show modern front-end development skills, thoughtful UX, form handling, state management, local browser storage, dashboard rendering, and ethical awareness around sensitive health-related data.

## Live Demo

Add your GitHub Pages, Netlify, or Vercel link here after deployment.

```text
https://yourusername.github.io/valordesk-veteran-support-platform/
```

## Features

- Anonymous ticket submission
- Random anonymous ticket code generation
- Category, urgency, and support-type selection
- Message length validation
- Basic warning for possible personal identifiers
- Ticket lookup by anonymous code
- Advocate-style dashboard
- Ticket filtering by category and status
- Ticket search
- Advocate response workflow
- Ticket status updates
- Sample demo-ticket loader
- Local browser storage using `localStorage`
- Responsive modern UI
- Crisis-support notice
- Strong prototype/privacy disclaimer

## Tech Stack

- HTML5
- CSS3
- JavaScript
- Browser `localStorage`

## Project Structure

```text
valordesk-veteran-support-platform/
├── index.html
├── styles.css
├── script.js
├── README.md
├── LICENSE
├── .gitignore
└── assets/
    └── screenshots/
```

## How It Works

1. A user submits an anonymous support request.
2. The app validates the message and generates a ticket code such as `VD-8391`.
3. The ticket is stored locally in the browser.
4. The user can enter the ticket code in the lookup area to check status and responses.
5. The advocate dashboard can filter, search, update status, and add responses.

## Important Disclaimer

This is a front-end prototype only. It is not a medical service, emergency service, crisis service, or HIPAA-compliant application.

Do not use this demo to collect or store real protected health information, names, Social Security numbers, addresses, VA claim numbers, medical record numbers, phone numbers, emails, or emergency information.

A production version would require legal review, privacy review, clinical review, secure backend infrastructure, authentication, authorization, encryption, audit logging, consent language, and a clear crisis-escalation workflow.

## Accessibility Considerations

The project uses semantic sections, visible form labels, keyboard-accessible controls, focus states, and responsive layouts. Future improvements could include a formal screen-reader pass, reduced-motion support, and automated accessibility testing.

## Future Improvements

- Node.js/Express backend
- PostgreSQL or MongoDB database
- Secure anonymous ticket lookup
- Provider authentication
- Role-based dashboard
- Encrypted ticket storage
- Audit logs
- Admin moderation tools
- Consent and privacy policy pages
- Crisis-escalation routing
- Email or SMS notifications
- Automated tests
- Deployment through GitHub Pages, Netlify, or Vercel

## Portfolio Summary

ValorDesk demonstrates the ability to design and build a polished, socially meaningful front-end application with real-world workflow thinking. It combines UI design, JavaScript logic, local state persistence, form validation, dashboard rendering, and privacy-conscious product planning.
