# Security policy

## Reporting a vulnerability

Please report it privately, not in a public issue or pull request.

Use GitHub's private reporting: open the **Security** tab of
[AutumnsGrove/pixelsort-go](https://github.com/AutumnsGrove/pixelsort-go/security/advisories/new) and choose
**Report a vulnerability**. Only the maintainer can read it.

Include what you found, the steps or input that trigger it, and the version (`pixelsort-go version`, or the image
digest). This is a one-person project, so there is no bug bounty and no fixed response time.

## What is in scope

The Go server (`server/`), the share Worker (`worker/`), the web app (`web/`), the engine's handling of hostile
images (`engine/`), and the container image and compose file.

Out of scope: "unlisted" share links being guessable by anyone who has the link (they are documented as not
private), and anything that needs access to the host or the tailnet the service runs on.

## Supported versions

Only the latest release and the current `main` get fixes.
