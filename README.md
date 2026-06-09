# Skyhawk Leasing Website — v3 with Admin Section

This version includes:
- `index.html` — public website
- `admin.html` — local administrator page
- `data.js` — default aircraft inventory
- `site.js` — renders aircraft cards on the public website
- `admin.js` — lets you add/edit/delete aircraft and upload preview photos
- `styles.css` — styling for the site and admin section

## Current default inventory

### N36JR
- 2012 Cessna 172S
- Garmin G1000 / GFC700 Autopilot / ADS-B In & Out
- 5,600 TT / 400 SMOH
- Default image path: `assets/n36jr/IMG_0468.JPEG`

### N745B
- Cessna 172S
- 2,200 TT / 0 SMOH
- Year and final avionics are placeholders until updated

## How to preview
Open `index.html` in your browser.

To use the admin section, open:
`admin.html`

Or click the `Admin` link in the nav/footer.

## How the admin section works
The admin page saves aircraft data to your browser using `localStorage`.
That means:
- It works well for local previewing
- Changes appear on your browser after saving and refreshing the public website
- It does not update the actual website files
- It is not a secure production admin panel

## Uploading photos in admin
The admin page can upload and compress photos for browser preview. This is useful to see how photos will look.

For production, use actual image paths like:
- `assets/n36jr/IMG_0468.JPEG`
- `assets/n745b/main.jpg`

Then upload those files to the `assets` folder.

## Important production note
A static HTML website cannot have a secure real admin dashboard by itself. For a real live website, connect this design to one of:

- Webflow CMS
- Squarespace
- WordPress
- Airtable + Softr
- Firebase / Supabase
- Netlify CMS / Decap CMS
- A custom backend

## If you already have N36JR photos
Copy your existing `assets/n36jr/` folder into this v3 website folder so the default image path works.
