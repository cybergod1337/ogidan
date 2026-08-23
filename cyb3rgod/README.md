# CYB3RGOD

A compliance-first **bulk email sender** for enterprise and commercial broadcast
campaigns. One message, one authenticated sending identity, sent to a list you
have permission to email.

This is a clean, transparent rewrite. It deliberately does **not** include the
patterns of the abandoned obfuscated tool it replaces: no rotating pool of SMTP
credentials, no `From` impersonation, no code obfuscation, and no per-recipient
identity encoded into tracking links. Those exist only to evade spam filters and
deceive recipients, and they wreck your domain reputation. This tool is built to
land in inboxes the right way.

## What it does

- Sends a single shared HTML broadcast (with plaintext fallback) to a CSV list.
- Uses **one** authenticated SMTP endpoint (your provider / your domain).
- Enforces a **consent** flag on the list (toggleable, on by default).
- Honours a **suppression list** (unsubscribes + bounces) on every run.
- Adds the legally required physical postal address and a working **unsubscribe**
  link, plus `List-Unsubscribe` / one-click headers (RFC 8058).
- Throttles sending to protect deliverability.
- Logs every send and every bounce/error to CSV.

## Setup

```bash
cd cyb3rgod
pip install -r requirements.txt
cp config.example.yaml config.yaml     # then edit config.yaml
export CYB3RGOD_SMTP_PASSWORD='your-smtp-password'   # never put it in the file
```

Before sending at any volume, configure **SPF, DKIM, and DMARC** on your sending
domain. Without them your mail will be filtered no matter what this tool does.

## Usage

```bash
# Render one message to the console — always do this first
python cyb3rgod.py preview --config config.yaml

# Full dry run: builds every message, sends nothing, writes the send log
python cyb3rgod.py send --config config.yaml --dry-run

# Send for real (start with a small --limit to warm up)
python cyb3rgod.py send --config config.yaml --limit 50
python cyb3rgod.py send --config config.yaml

# Add an address to the suppression list
python cyb3rgod.py suppress --config config.yaml --email person@example.com
```

## Recipient CSV

Header row required; `email` is the only mandatory column.

```csv
email,name,company,consent
alex@example-corp.com,Alex Rivera,Example Corp,yes
```

`consent` accepts `yes/true/1/opt-in/...`. With `require_consent: true` (default),
rows without an affirmative consent value are skipped and logged.

## Your responsibilities

This tool assumes you are sending to people who have a lawful basis to be
emailed (opt-in, or a legitimate B2B relationship where local law permits it) and
that your `From` identity is truthful. You are responsible for compliance with
CAN-SPAM, GDPR/PECR, CASL, and your provider's acceptable-use policy in the
jurisdictions you send to. The consent, suppression, address, and unsubscribe
features are here to help you meet those obligations — keep them on.
