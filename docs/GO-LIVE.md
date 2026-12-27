# Moving blakeschubert.com here

Prep is done: the domain is attached to the Vercel project, but DNS still points at Framer (checked 27 December 2026; the values below are the ones Vercel asks for).

**First publish the reviewed version on Vercel.** Until then the production version there is the one from before the quality review, and the domain would show that one.

## Switch (in Wix, Domains, DNS records)

1. Note the current values first, including `www`. They are the way back.
2. Change the two `A` records for `blakeschubert.com` from `31.43.161.6` and `31.43.160.6` to `216.198.79.1` and `64.29.17.1`.
3. Change the `CNAME` for `www` to `f9737ba75c1ee63d.vercel-dns-017.com`.
4. Leave everything else alone, above all `MX` and `TXT` (email).
5. Keep the Framer site published for a few days while DNS updates everywhere.

Vercel issues the HTTPS certificate once DNS points here. `www` redirects to the bare domain.

**To undo:** put the old values back.

## What is set up

- `vercel.json`: security headers, and `noindex` on `*.vercel.app` addresses only.
- `vite.config`: canonical links, `sitemap.xml` and `robots.txt`, all for blakeschubert.com.
- The content security policy allows one inline script by its hash. If the script in `head.html` changes, update the hash.
