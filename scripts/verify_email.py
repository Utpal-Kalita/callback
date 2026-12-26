#!/usr/bin/env python3
"""Check an address at SMTP level before sending to it.

Usage:
    python3 scripts/verify_email.py address@domain.com [more@addresses ...]
    python3 scripts/verify_email.py --file addresses.txt

For each address it:
  1. looks up the domain's MX records,
  2. connects to the highest-priority mail exchanger,
  3. says HELO, MAIL FROM a neutral address, RCPT TO the address, then QUIT.

It never sends a message: no DATA is issued. That is what makes this safe to run
against a live address.

Verdicts:
  ok         the server accepted the recipient (250/251)
  dead       the server refused the recipient (5xx) - do not send, it will bounce
  unknown    greylisted, catch-all-looking, rate limited or the server refused the
             probe for policy reasons (4xx, or a refusal at MAIL FROM). Not proof
             the address is good or bad; treat as unverified.

Requirements: python3 and dnspython (pip install dnspython).
"""
import argparse
import smtplib
import socket
import sys

import dns.resolver


FROM_ADDRESS = "postmaster@example.com"  # a neutral envelope sender, never delivered
HELO = "verify.local"
TIMEOUT = 15


def mx_hosts(domain):
    try:
        answers = dns.resolver.resolve(domain, "MX")
        return [str(r.exchange).rstrip(".") for r in sorted(answers, key=lambda r: r.preference)]
    except Exception:
        return []


def check(address):
    domain = address.rsplit("@", 1)[-1].lower()
    hosts = mx_hosts(domain)
    if not hosts:
        return "dead", "no MX records for the domain"

    last = "no mail exchanger answered"
    for host in hosts[:2]:
        try:
            server = smtplib.SMTP(host, 25, timeout=TIMEOUT)
            try:
                server.ehlo_or_helo_if_needed()
                code, _ = server.mail(FROM_ADDRESS)
                if code >= 500:
                    return "unknown", f"MAIL FROM refused by {host} ({code})"
                code, message = server.rcpt(address)
            finally:
                try:
                    server.quit()
                except Exception:
                    pass
            text = message.decode(errors="replace").strip() if isinstance(message, bytes) else str(message)
            if code in (250, 251):
                return "ok", f"{code} {text}"
            if code >= 500:
                return "dead", f"{code} {text}"
            last = f"{code} {text}"
        except (socket.timeout, smtplib.SMTPException, OSError) as err:
            last = f"{host}: {type(err).__name__}"
    return "unknown", last


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("addresses", nargs="*")
    ap.add_argument("--file", help="file with one address per line")
    args = ap.parse_args()

    targets = list(args.addresses)
    if args.file:
        with open(args.file) as fh:
            targets += [line.strip() for line in fh if line.strip() and not line.startswith("#")]

    if not targets:
        ap.print_help()
        return 2

    dead = 0
    for address in targets:
        verdict, detail = check(address)
        if verdict == "dead":
            dead += 1
        print(f"{verdict:8} {address:50} {detail}")
    print(f"\n{len(targets)} checked, {dead} dead")
    return 0


if __name__ == "__main__":
    sys.exit(main())
