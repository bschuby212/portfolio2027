# Moving blakeschubert.com here

**Switched on 28 December 2026 (UTC).** blakeschubert.com and `www` point at Vercel, and both HTTPS certificates are issued and renew by themselves. `www` redirects to the bare domain.

For about an hour after the switch some networks still remember the old address. A page can then load from Vercel while a few of its files are asked of Framer and come back 404. It clears when the old records expire (1 hour).

## Records (in Wix, Domains, DNS records)

| Record | Now | Before (Framer) |
|---|---|---|
| `A` blakeschubert.com | `216.198.79.1`, `64.29.17.1` | `31.43.161.6`, `31.43.160.6` |
| `CNAME` www | `f9737ba75c1ee63d.vercel-dns-017.com` | `sites.framer.app` |

`NS`, `SOA` and DNSSEC were left alone. The domain has no `MX` or `TXT` records. Keep the Framer site published for a few days.

**To undo:** put the old values back.

## What is set up

- `vercel.json`: security headers, and `noindex` on `*.vercel.app` addresses only.
- `vite.config`: canonical links, `sitemap.xml` and `robots.txt`, all for blakeschubert.com.
- The content security policy allows one inline script by its hash. If the script in `head.html` changes, update the hash.
