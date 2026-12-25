# Security Policy

CoverLab runs 100% client-side with no accounts, backend server, or database.

## Reporting a Vulnerability
If you find an XSS, SVG sanitization bypass, CSP issue, or unsafe URL handling bug, please report it privately to the maintainer (see `/about`) instead of posting exploit details in a public issue.

## Security Expectations
- All user-entered text must be rendered via `textContent` / safe DOM APIs (never unescaped `innerHTML`).
- Colors, URLs, filenames, and custom CSS inputs are strictly sanitized before rendering or exporting.
- External analytics stays disabled unless explicitly configured in `js/config.js` and accepted by the user.
