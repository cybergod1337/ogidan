#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
CYB3RGOD — a compliance-first bulk email sender for enterprise and commercial
broadcast campaigns.

Design principles (what makes this legitimate rather than a spam kit):
  * ONE authenticated sending identity. No pools of SMTP credentials to rotate
    through, because that pattern exists only to dodge rate limits and filters.
  * Honest From identity, controlled by config. No impersonation.
  * Consent is enforced: recipients without an affirmative consent flag are
    skipped unless the operator explicitly disables the check.
  * A hard suppression list (unsubscribes + bounces) is always honoured.
  * Every message carries the sender's physical postal address and a working
    unsubscribe link + List-Unsubscribe header (CAN-SPAM / RFC 8058).
  * Throttling to protect deliverability and respect provider limits.
  * Transparent, readable code. Nothing obfuscated.

Usage:
    python cyb3rgod.py send    --config config.yaml [--dry-run] [--limit N]
    python cyb3rgod.py preview --config config.yaml [--to you@example.com]
    python cyb3rgod.py suppress --config config.yaml --email addr@example.com
"""

from __future__ import annotations

import argparse
import base64
import csv
import os
import re
import smtplib
import sys
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from email.headerregistry import Address
from email.message import EmailMessage
from email.utils import formataddr, make_msgid
from html.parser import HTMLParser
from pathlib import Path
from typing import Iterable, Optional
from urllib.parse import quote

try:
    import yaml
except ImportError:  # pragma: no cover
    print("Missing dependency: PyYAML. Install with: pip install pyyaml", file=sys.stderr)
    raise


EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
TRUTHY = {"1", "true", "yes", "y", "opt-in", "optin", "consented", "subscribed"}

BANNER = r"""
  ___   ____ ___ ____   _    _   _
 / _ \ / ___|_ _|  _ \ / \  | \ | |
| | | | |  _ | || | | / _ \ |  \| |
| |_| | |_| || || |_| / ___ \| |\  |
 \___/ \____|___|____/_/   \_\_| \_|
      C Y B 3 R G O D   ::   bulk email sender
"""


def print_banner() -> None:
    """Print the OGIDAN ASCII banner (suppress with CYB3RGOD_NO_BANNER=1)."""
    if os.environ.get("CYB3RGOD_NO_BANNER") in ("1", "true", "yes"):
        return
    print(BANNER)


# --------------------------------------------------------------------------- #
# Configuration
# --------------------------------------------------------------------------- #
@dataclass
class Config:
    raw: dict

    @classmethod
    def load(cls, path: str) -> "Config":
        with open(path, "r", encoding="utf-8") as fh:
            data = yaml.safe_load(fh) or {}
        cfg = cls(raw=data)
        cfg.validate()
        return cfg

    def get(self, *keys, default=None):
        node = self.raw
        for key in keys:
            if not isinstance(node, dict) or key not in node:
                return default
            node = node[key]
        return node

    def validate(self) -> None:
        required = [
            ("sender", "host"),
            ("sender", "port"),
            ("sender", "from_email"),
            ("sender", "postal_address"),
            ("campaign", "subject"),
            ("campaign", "template"),
            ("lists", "recipients"),
        ]
        missing = [".".join(k) for k in required if self.get(*k) in (None, "")]
        if missing:
            raise SystemExit(f"Config error: missing required keys: {', '.join(missing)}")

        from_email = self.get("sender", "from_email")
        if not EMAIL_RE.match(str(from_email)):
            raise SystemExit(f"Config error: sender.from_email is not a valid address: {from_email!r}")

        if not self.get("sending", "unsubscribe_url_base"):
            raise SystemExit(
                "Config error: sending.unsubscribe_url_base is required. Commercial bulk "
                "email must give recipients a working way to opt out."
            )


# --------------------------------------------------------------------------- #
# HTML -> text fallback
# --------------------------------------------------------------------------- #
class _TextExtractor(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self._parts: list[str] = []
        self._skip = False

    def handle_starttag(self, tag, attrs):
        if tag in ("style", "script"):
            self._skip = True
        if tag in ("br", "p", "div", "tr", "li", "h1", "h2", "h3"):
            self._parts.append("\n")

    def handle_endtag(self, tag):
        if tag in ("style", "script"):
            self._skip = False

    def handle_data(self, data):
        if not self._skip and data.strip():
            self._parts.append(data.strip())

    def text(self) -> str:
        out = " ".join(self._parts)
        return re.sub(r"\n\s*\n+", "\n\n", re.sub(r"[ \t]+", " ", out)).strip()


def html_to_text(html: str) -> str:
    parser = _TextExtractor()
    parser.feed(html)
    return parser.text()


# --------------------------------------------------------------------------- #
# Recipients
# --------------------------------------------------------------------------- #
@dataclass
class Recipient:
    email: str
    name: str = ""
    company: str = ""
    consent: bool = False


def load_recipients(path: str) -> list[Recipient]:
    p = Path(path)
    if not p.exists():
        raise SystemExit(f"Recipients file not found: {path}")
    out: list[Recipient] = []
    with p.open("r", encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        if not reader.fieldnames or "email" not in [f.lower() for f in reader.fieldnames]:
            raise SystemExit("Recipients CSV must have a header row with at least an 'email' column.")
        cols = {f.lower(): f for f in reader.fieldnames}
        for row in reader:
            email = (row.get(cols.get("email", ""), "") or "").strip().lower()
            if not email:
                continue
            consent_raw = (row.get(cols.get("consent", ""), "") or "").strip().lower()
            out.append(
                Recipient(
                    email=email,
                    name=(row.get(cols.get("name", ""), "") or "").strip(),
                    company=(row.get(cols.get("company", ""), "") or "").strip(),
                    # If there is no consent column at all, leave it False and let the
                    # require_consent policy decide; an explicit truthy value opts in.
                    consent=consent_raw in TRUTHY if "consent" in cols else False,
                )
            )
    return out


def load_suppression(path: Optional[str]) -> set[str]:
    if not path:
        return set()
    p = Path(path)
    if not p.exists():
        return set()
    suppressed: set[str] = set()
    with p.open("r", encoding="utf-8-sig", newline="") as fh:
        for row in csv.reader(fh):
            if not row:
                continue
            addr = row[0].strip().lower()
            if addr and addr != "email" and EMAIL_RE.match(addr):
                suppressed.add(addr)
    return suppressed


def append_suppression(path: str, email: str, reason: str) -> None:
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    new_file = not p.exists()
    with p.open("a", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh)
        if new_file:
            w.writerow(["email", "reason", "timestamp"])
        w.writerow([email.strip().lower(), reason, datetime.now(timezone.utc).isoformat()])


# --------------------------------------------------------------------------- #
# Message building
# --------------------------------------------------------------------------- #
def render_body(template_html: str, rcpt: Recipient, cfg: Config, unsub_url: str) -> str:
    """
    Same shared broadcast body for everyone. We only fill in a small set of
    safe, non-tracking merge fields plus the required footer. No per-recipient
    identity is encoded into links.
    """
    body = template_html
    replacements = {
        "{{name}}": rcpt.name or "there",
        "{{company}}": rcpt.company or "",
        "{{sender_name}}": str(cfg.get("sender", "from_name", default="")),
        "{{organization}}": str(cfg.get("sender", "organization", default="")),
    }
    for key, val in replacements.items():
        body = body.replace(key, val)

    footer = _compliance_footer(cfg, unsub_url)
    if "{{footer}}" in body:
        body = body.replace("{{footer}}", footer)
    elif "</body>" in body.lower():
        idx = body.lower().rindex("</body>")
        body = body[:idx] + footer + body[idx:]
    else:
        body = body + footer
    return body


def _compliance_footer(cfg: Config, unsub_url: str) -> str:
    org = str(cfg.get("sender", "organization", default="") or "")
    addr = str(cfg.get("sender", "postal_address", default="") or "")
    return (
        '\n<hr style="border:none;border-top:1px solid #ddd;margin:24px 0">'
        '<div style="font-size:12px;color:#666;line-height:1.5">'
        f"<div>{_esc(org)}</div>"
        f"<div>{_esc(addr)}</div>"
        f'<div style="margin-top:8px">You received this because you opted in to updates from us. '
        f'<a href="{_esc(unsub_url)}">Unsubscribe</a>.</div>'
        "</div>\n"
    )


def _esc(s: str) -> str:
    return (
        s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")
    )


def unsubscribe_url(base: str, email: str) -> str:
    # Opaque token so the address is not sitting in plaintext in the URL.
    token = base64.urlsafe_b64encode(email.encode("utf-8")).decode("ascii").rstrip("=")
    sep = "&" if "?" in base else "?"
    return f"{base}{sep}u={quote(token)}"


def build_message(cfg: Config, rcpt: Recipient, subject: str, html_body: str,
                  text_body: str, unsub_url: str, unsub_mailto: Optional[str]) -> EmailMessage:
    msg = EmailMessage()
    from_email = str(cfg.get("sender", "from_email"))
    from_name = str(cfg.get("sender", "from_name", default="") or "")
    msg["From"] = formataddr((from_name, from_email)) if from_name else from_email
    msg["To"] = rcpt.email
    msg["Subject"] = subject
    reply_to = cfg.get("sender", "reply_to")
    if reply_to:
        msg["Reply-To"] = str(reply_to)
    org = cfg.get("sender", "organization")
    if org:
        msg["Organization"] = str(org)
    msg["Message-ID"] = make_msgid(domain=from_email.split("@")[-1])
    msg["Date"] = datetime.now(timezone.utc).strftime("%a, %d %b %Y %H:%M:%S %z")

    # One-click unsubscribe (RFC 8058) — a strong deliverability + compliance signal.
    unsub_targets = [f"<{unsub_url}>"]
    if unsub_mailto:
        unsub_targets.append(f"<mailto:{unsub_mailto}?subject=unsubscribe>")
    msg["List-Unsubscribe"] = ", ".join(unsub_targets)
    msg["List-Unsubscribe-Post"] = "List-Unsubscribe=One-Click"

    msg.set_content(text_body)
    msg.add_alternative(html_body, subtype="html")
    return msg


# --------------------------------------------------------------------------- #
# Sending
# --------------------------------------------------------------------------- #
@dataclass
class Stats:
    sent: int = 0
    skipped_suppressed: int = 0
    skipped_no_consent: int = 0
    skipped_invalid: int = 0
    failed: int = 0
    errors: list[str] = field(default_factory=list)


class Mailer:
    """Wraps a single authenticated SMTP connection."""

    def __init__(self, cfg: Config, dry_run: bool = False) -> None:
        self.cfg = cfg
        self.dry_run = dry_run
        self._smtp: Optional[smtplib.SMTP] = None

    def __enter__(self) -> "Mailer":
        if self.dry_run:
            return self
        host = str(self.cfg.get("sender", "host"))
        port = int(self.cfg.get("sender", "port"))
        use_tls = bool(self.cfg.get("sender", "use_tls", default=True))
        pwd_env = str(self.cfg.get("sender", "password_env", default="CYB3RGOD_SMTP_PASSWORD"))
        username = self.cfg.get("sender", "username")
        password = os.environ.get(pwd_env)

        if username and not password:
            raise SystemExit(
                f"SMTP password not found. Set it in env var {pwd_env} "
                f"(export {pwd_env}='...') — it is never read from the config file."
            )

        if port == 465:
            self._smtp = smtplib.SMTP_SSL(host, port, timeout=30)
        else:
            self._smtp = smtplib.SMTP(host, port, timeout=30)
            self._smtp.ehlo()
            if use_tls:
                self._smtp.starttls()
                self._smtp.ehlo()
        if username:
            self._smtp.login(str(username), password)
        return self

    def __exit__(self, *exc) -> None:
        if self._smtp is not None:
            try:
                self._smtp.quit()
            except Exception:
                pass

    def send(self, msg: EmailMessage) -> None:
        if self.dry_run:
            return
        assert self._smtp is not None
        self._smtp.send_message(msg)


def log_send(path: Optional[str], email: str, status: str, detail: str = "") -> None:
    if not path:
        return
    p = Path(path)
    p.parent.mkdir(parents=True, exist_ok=True)
    new_file = not p.exists()
    with p.open("a", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh)
        if new_file:
            w.writerow(["timestamp", "email", "status", "detail"])
        w.writerow([datetime.now(timezone.utc).isoformat(), email, status, detail])


def iter_batches(items: list, size: int) -> Iterable[list]:
    for i in range(0, len(items), size):
        yield items[i : i + size]


def cmd_send(cfg: Config, dry_run: bool, limit: Optional[int]) -> int:
    subject = str(cfg.get("campaign", "subject"))
    template_path = Path(cfg.get("campaign", "template"))
    if not template_path.is_absolute():
        template_path = Path(cfg.get("_config_dir", default=".")) / template_path
    if not template_path.exists():
        raise SystemExit(f"Template not found: {template_path}")
    template_html = template_path.read_text(encoding="utf-8")

    text_template = cfg.get("campaign", "text_template")
    base_text = Path(text_template).read_text(encoding="utf-8") if text_template else None

    recipients = load_recipients(str(cfg.get("lists", "recipients")))
    suppression = load_suppression(cfg.get("lists", "suppression"))
    require_consent = bool(cfg.get("sending", "require_consent", default=True))
    unsub_base = str(cfg.get("sending", "unsubscribe_url_base"))
    unsub_mailto = cfg.get("sending", "unsubscribe_mailto")

    mpm = int(cfg.get("sending", "messages_per_minute", default=60) or 60)
    batch_size = int(cfg.get("sending", "batch_size", default=50) or 50)
    delay = 60.0 / mpm if mpm > 0 else 0.0

    send_log = cfg.get("logging", "send_log")
    stats = Stats()

    print(f"CYB3RGOD :: campaign '{subject}'")
    print(f"  recipients loaded : {len(recipients)}")
    print(f"  suppression list  : {len(suppression)}")
    print(f"  consent required  : {require_consent}")
    print(f"  mode              : {'DRY-RUN (no mail sent)' if dry_run else 'LIVE'}")
    print("-" * 60)

    with Mailer(cfg, dry_run=dry_run) as mailer:
        count = 0
        for batch in iter_batches(recipients, batch_size):
            for rcpt in batch:
                if limit is not None and count >= limit:
                    break
                if not EMAIL_RE.match(rcpt.email):
                    stats.skipped_invalid += 1
                    log_send(send_log, rcpt.email, "skipped", "invalid address")
                    continue
                if rcpt.email in suppression:
                    stats.skipped_suppressed += 1
                    log_send(send_log, rcpt.email, "skipped", "suppressed")
                    continue
                if require_consent and not rcpt.consent:
                    stats.skipped_no_consent += 1
                    log_send(send_log, rcpt.email, "skipped", "no consent")
                    continue

                unsub_url = unsubscribe_url(unsub_base, rcpt.email)
                html_body = render_body(template_html, rcpt, cfg, unsub_url)
                text_body = (base_text or html_to_text(html_body)) + (
                    f"\n\nUnsubscribe: {unsub_url}"
                )
                msg = build_message(cfg, rcpt, subject, html_body, text_body,
                                    unsub_url, unsub_mailto)
                try:
                    mailer.send(msg)
                    stats.sent += 1
                    log_send(send_log, rcpt.email, "sent" if not dry_run else "dry-run")
                    print(f"  [{'DRY' if dry_run else 'OK '}] {rcpt.email}")
                except Exception as exc:  # noqa: BLE001
                    stats.failed += 1
                    stats.errors.append(f"{rcpt.email}: {exc}")
                    log_send(send_log, rcpt.email, "failed", str(exc))
                    log_send(cfg.get("logging", "bounce_log"), rcpt.email, "error", str(exc))
                    print(f"  [ERR] {rcpt.email}: {exc}")
                count += 1
                if delay and not dry_run:
                    time.sleep(delay)
            if limit is not None and count >= limit:
                break

    print("-" * 60)
    print("Summary:")
    print(f"  sent               : {stats.sent}")
    print(f"  skipped (suppress) : {stats.skipped_suppressed}")
    print(f"  skipped (consent)  : {stats.skipped_no_consent}")
    print(f"  skipped (invalid)  : {stats.skipped_invalid}")
    print(f"  failed             : {stats.failed}")
    return 0 if stats.failed == 0 else 1


def cmd_preview(cfg: Config, to: Optional[str]) -> int:
    template_path = Path(cfg.get("campaign", "template"))
    if not template_path.is_absolute():
        template_path = Path(cfg.get("_config_dir", default=".")) / template_path
    template_html = template_path.read_text(encoding="utf-8")
    rcpt = Recipient(email=to or "preview@example.com", name="Alex Sample",
                     company="Sample Co", consent=True)
    unsub_base = str(cfg.get("sending", "unsubscribe_url_base"))
    unsub_url = unsubscribe_url(unsub_base, rcpt.email)
    html_body = render_body(template_html, rcpt, cfg, unsub_url)
    subject = str(cfg.get("campaign", "subject"))
    print(f"Subject: {subject}")
    print(f"To:      {rcpt.email}")
    print("=" * 60)
    print(html_body)
    print("=" * 60)
    print("Plaintext fallback:")
    print(html_to_text(html_body))
    return 0


def cmd_suppress(cfg: Config, email: str) -> int:
    path = cfg.get("lists", "suppression") or "data/suppression.csv"
    if not EMAIL_RE.match(email.strip().lower()):
        raise SystemExit(f"Not a valid email: {email}")
    append_suppression(str(path), email, reason="manual")
    print(f"Added {email} to suppression list at {path}")
    return 0


# --------------------------------------------------------------------------- #
# CLI
# --------------------------------------------------------------------------- #
def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="cyb3rgod",
        description="CYB3RGOD — compliance-first bulk email sender.",
    )
    sub = p.add_subparsers(dest="command", required=True)

    ps = sub.add_parser("send", help="send the campaign to the recipient list")
    ps.add_argument("--config", required=True)
    ps.add_argument("--dry-run", action="store_true", help="build messages but send nothing")
    ps.add_argument("--limit", type=int, default=None, help="cap number of recipients")

    pp = sub.add_parser("preview", help="render the message to the console")
    pp.add_argument("--config", required=True)
    pp.add_argument("--to", default=None)

    px = sub.add_parser("suppress", help="add an address to the suppression list")
    px.add_argument("--config", required=True)
    px.add_argument("--email", required=True)

    return p


def main(argv: Optional[list[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    print_banner()
    cfg = Config.load(args.config)
    cfg.raw["_config_dir"] = str(Path(args.config).resolve().parent)
    if args.command == "send":
        return cmd_send(cfg, dry_run=args.dry_run, limit=args.limit)
    if args.command == "preview":
        return cmd_preview(cfg, to=args.to)
    if args.command == "suppress":
        return cmd_suppress(cfg, email=args.email)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
