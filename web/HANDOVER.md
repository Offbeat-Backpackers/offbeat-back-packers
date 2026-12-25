# Running and handing over the site

## What is live (24 December 2026)
- **https://offbeatbackpackers.com** runs in the brand's own Cloudflare account, so there is nothing to transfer.
- Worker `offbeat-backpackers`, D1 database `offbeat-backpackers`, and the domain attached as a custom domain. The ids are in `wrangler.jsonc`.
- A redirect rule sends `www` and plain `http` to `https://offbeatbackpackers.com`.
- The domain is registered at GoDaddy and uses Cloudflare's nameservers. Two GoDaddy A records (`13.248.243.5` and `76.223.105.230`), which served its "Launching Soon" page, were removed.
- The releases so far (latest 25 December 2026) were published with the site's files packed inside the Worker, because of a limit in the setup they were published from. The package is 2.76 MB of the free plan's 3 MB, so there is little room for more photos that way. The first normal deploy below replaces it, and serves files faster and without using up the Worker's request allowance.

## Publish a change
On a computer with Node 22, logged in to the brand's Cloudflare account:
```
cd web
npm ci
npx wrangler login
npm run deploy
```

## Reading sign-ups and enquiries
Set a long random password for exports, and keep it in a password manager:
```
npx wrangler secret put EXPORT_TOKEN
```
Download the lists as spreadsheets:
```
curl -H "Authorization: Bearer THE_PASSWORD" https://offbeatbackpackers.com/api/export/subscribers -o subscribers.csv
curl -H "Authorization: Bearer THE_PASSWORD" https://offbeatbackpackers.com/api/export/enquiries -o enquiries.csv
```
They are also visible in the dashboard under **Storage & Databases > D1**.

**Email alerts for enquiries (recommended):** until this is on, nobody is told when an enquiry arrives. Turn on **Email Routing** for the domain and verify the address that should receive alerts. Then uncomment `send_email` and `vars` in `wrangler.jsonc`, set `NOTIFY_TO` to that address, and deploy. Turning on Email Routing changes the domain's MX records, so don't do it if email for the domain is already hosted elsewhere.

**Deleting someone's details** when they ask:
```
npx wrangler d1 execute DB --remote --command "DELETE FROM subscribers WHERE email = 'person@example.com'"
npx wrangler d1 execute DB --remote --command "DELETE FROM enquiries WHERE email = 'person@example.com'"
```

## Publish automatically from GitHub (optional)
The token used for the first release expires on 31 December 2026, so make a new one for this. Create a Cloudflare API token from the "Edit Cloudflare Workers" template and add **D1: Edit**. In the GitHub repository's **Settings > Secrets and variables > Actions**, add the secret `CLOUDFLARE_API_TOKEN` and the variable `CLOUDFLARE_DEPLOY` with the value `true`. Every change merged to `main` is then checked and published.

## Client sign-off
- [ ] The four promises on the homepage ("Hold us to this when we open") are ones the business will keep.
- [ ] The privacy page has been reviewed by a lawyer, and names the legal entity if it needs to.
- [ ] The three journal posts are approved. They were written for launch and are signed by the brand.
- [ ] The name and logo have been through a trademark search.
- [ ] A real contact email and social links are in `src/lib/site.ts`.
- [ ] Launch emails: the site collects addresses but doesn't send newsletters. Import the CSV into an email tool, with an unsubscribe link in every email.

## After launch
- Add the site to Google Search Console and submit `https://offbeatbackpackers.com/sitemap.xml`.
- Visitor numbers are in Cloudflare under **Web Analytics**. It works without cookies.
- To undo a bad release: `npx wrangler rollback`.
