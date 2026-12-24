# Putting the site online and handing it over

Do this in the **client's own Cloudflare account**. Moving a Worker and its database between accounts later means setting them up again and copying the data. The client can invite you under **Manage Account > Members**.

## 1. Domain
In Cloudflare, add `offbeatbackpackers.com` as a site. At the company where the domain was bought, replace the nameservers with the two Cloudflare gives you. Wait until Cloudflare shows the domain as **Active**.

On 24 December 2026 the domain used GoDaddy's nameservers (`ns69` and `ns70.domaincontrol.com`) and had no email (MX) records, so the change is made in GoDaddy under **Domain > DNS > Nameservers**.

If email has been added since, check that its MX and TXT records were copied across before changing nameservers.

## 2. Database (once)
```
cd web
npm ci
npx wrangler login
npx wrangler d1 create offbeat-backpackers
```
Copy the `database_id` it prints into the `d1_databases` entry in `wrangler.jsonc`, and commit that change. The id isn't a secret.

## 3. Publish
```
npm run deploy
```
This gives you a `workers.dev` address. Open it and send a test through both forms.

## 4. Connect the domain
In `wrangler.jsonc`, uncomment the `routes` line (add a comma after the line above it) and run `npm run deploy` again. If Cloudflare says a DNS record already exists for the domain, remove the old A, AAAA or CNAME record for the bare domain first. Cloudflare will probably import two GoDaddy A records, `13.248.243.5` and `76.223.105.230`; those are the ones to remove.

Then set up `www`: **Rules > Redirect Rules > Create**, choose the "Redirect from WWW to root" template and deploy it. It needs a proxied DNS record for `www`; Cloudflare offers to add one.

Set `workers_dev` to `false` once the domain works, so there is only one public address.

## 5. Reading sign-ups and enquiries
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

## 6. Publish automatically from GitHub (optional)
Create a Cloudflare API token from the "Edit Cloudflare Workers" template and add **D1: Edit**. In the GitHub repository's **Settings > Secrets and variables > Actions**, add the secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`, and the variable `CLOUDFLARE_DEPLOY` with the value `true`. Every change merged to `main` is then checked and published.

## 7. Client sign-off before launch
- [ ] The four promises on the homepage ("Hold us to this when we open") are ones the business will keep.
- [ ] The privacy page has been reviewed by a lawyer, and names the legal entity if it needs to.
- [ ] The three journal posts are approved. They were written for launch and are signed by the brand.
- [ ] The name and logo have been through a trademark search.
- [ ] A real contact email and social links are in `src/lib/site.ts`.
- [ ] Launch emails: the site collects addresses but doesn't send newsletters. Import the CSV into an email tool, with an unsubscribe link in every email.

## 8. After launch
- Add the site to Google Search Console and submit `https://offbeatbackpackers.com/sitemap.xml`.
- For visitor numbers without cookies, turn on **Web Analytics** in Cloudflare. The site's security policy already allows it.
- To undo a bad release: `npx wrangler rollback`.
