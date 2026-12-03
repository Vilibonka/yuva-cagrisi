# Security policy

## Report a vulnerability

Report suspected vulnerabilities privately. If **Report a vulnerability** is available, use the [repository's Security tab](https://github.com/Vilibonka/yuva-cagrisi/security). Otherwise, [open a public issue](https://github.com/Vilibonka/yuva-cagrisi/issues/new) asking a maintainer for a private channel. Keep the public issue limited to that request.

In your private report, include:

- The affected component, commit SHA, and relevant configuration.
- The expected and observed behavior and which accounts or permissions are involved.
- The potential impact on users or data, with sanitized evidence from an authorized local instance.

Remove credentials, session tokens, contact information, private conversations, and real listing photos from your report. Coordinate public disclosure with the maintainer after the report has been reviewed.

## Reporting scope

Use the latest commit on the default branch when possible. The scope includes the web client, mobile client, API, and their shared account, listing, adoption, messaging, and moderation workflows. Reproduce the issue on an isolated instance you control, using synthetic accounts and data. Use the application's in-app reporting flow for inappropriate listings.

## Local development and public deployment

- Keep the sample database configuration and seeded administrator in disposable local environments. Use synthetic accounts and photos when sharing a demo.
- The development API listens on all interfaces for mobile testing. Restrict access to trusted devices when using a physical phone.
- Store secrets outside version control and supply unique authentication and database credentials for any hosted environment. Restrict database access and configure HTTPS and explicit allowed origins before exposing the API.
- Password reset uses Ethereal test email and a local web URL. Configure a mail provider and a deployment-specific reset URL before relying on password recovery in a hosted environment.
- Listing photos use local storage. Review upload handling, access, backups, and data retention before accepting real user data.
