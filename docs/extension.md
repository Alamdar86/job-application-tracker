# Browser extension / bookmarklet

Author: Alamdar Hussain

## Bookmarklet (works today, no install)

1. Open the tracker → **Integrations** tab → drag **📌 Save to Job Tracker** to your bookmarks bar
   (or copy the code and create a bookmark with it as the URL).
2. On any LinkedIn / Indeed / company job page, click the bookmark.
3. The tracker opens with `?importUrl=<job page URL>` and prefills the Add Job form
   (title/company/source guessed from the URL slug). Review, then save.

Bookmarklet code:

```js
javascript:window.open('https://job-application-tracker-umber-gamma.vercel.app/?importUrl='+encodeURIComponent(location.href),'_blank')
```

Also see `public/extension/index.html` for a shareable install page.

## Full Chrome extension (future)

A Manifest V3 extension would add: toolbar button + context menu "Save to Job Tracker",
content-script extraction of title/company/salary from LinkedIn/Indeed DOM, and a popup
that POSTs to `/api/alerts` (pending review) using the user's session / API key.
It needs Chrome Web Store publishing and per-site DOM maintenance, so the bookmarklet
is the supported route today. No extension is published yet — this doc is the plan.
