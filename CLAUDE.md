# Standing instructions

## NBTE internal memos (owner's house format)

Whenever the user asks for a memo, produce a Word (.docx) memo in exactly this format.
Blank template: `docs/templates/NBTE_Internal_Memo_Template.docx` (generator: `docs/templates/make_memo_template.js`, logo: `docs/templates/nbte-logo-black.jpg`).
This format overrides the green/gold branding of the nbte-office-documents skill; keep that skill's other rules (British spelling, no em dashes, no invented facts, bracketed placeholders).

**Page and type**
- US Letter, margins: top 0.49 in, bottom 0.39 in, left and right 1 in.
- Font: Bookman Old Style, 12 pt, black only. No colour, no tables, no rules, no footer.
- Body: justified, 1.5 line spacing, no space after paragraphs (no blank lines between body paragraphs).

**Header (all centred)**
1. Black NBTE logo, about 1 in wide, then one blank line.
2. **NATIONAL BOARD FOR TECHNICAL EDUCATION, KADUNA** (bold, capitals).
3. **INTERNAL MEMO** (bold, capitals).

**Address lines (left aligned, tab stop at 4 in)**
- `FROM:` [Director, Dept abbreviation] then tab, then `TO:` The Executive Secretary (labels bold).
- Next line, at the tab: `DATE:` 8th October 2026 style (ordinal day, full month, year).
- One blank line, then **Subject: …** in bold, Title Case, then one blank line.

**Body (flowing prose, no headings, no numbered lists)**
- Opens: "I wish to bring to the attention of the Executive Secretary …".
- Background, then key points, one paragraph each. Names of attendees or parties may be listed one per line in bold ("Name, Organisation").
- Key names, organisations and deadlines in bold (e.g. **7th November 2026**).
- "In view of the above, …" for the recommendation or request.
- Attachments: "Attached herewith for the kind information of the Executive Secretary is …, for further reference and necessary directives."
- Closes: "Your kind attention and further directives are highly appreciated."

**Sign-off**
- Three blank lines, then single-spaced: **Name** (bold), Designation, Department.

## Old Panteka website: live hosting (standing rule)

- The live site is **https://oldpantekakaduna.org.ng**, on the owner's paid hosting (control panel: cPanel/DirectAdmin, server da46.host-ww.net). **Render is temporary** (preview/backup only).
- **Automatic deploy (since 24 Dec 2026):** pushing a change under `website/` to `main` runs the GitHub Action "Deploy live site" (`.github/workflows/deploy-live.yml`). It uploads `website/` over FTPS to `domains/oldpantekakaduna.org.ng/public_html/`, fixes permissions (files 644, folders 755) and checks every image on every page returns 200. FTP login is in repo secrets FTP_SERVER / FTP_USERNAME / FTP_PASSWORD (set by the owner; never ask for them).
- After each push, watch the run (`gh run list -R AbuAmra1984/old-panteka-digita`) and only call the update live once it is green and you have checked the live site yourself.
- Image files copied from uploads can arrive as mode 600, which the hosting serves as 403. Run `chmod -R u+rwX,go+rX website` before committing.
- After **every** website change: rebuild (`node website-src/build.js`), run the page checks, commit and push, then rebuild the upload zip
  `deliverables/oldpanteka-website.zip` (contents of `website/`, including `.htaccess`) and send it to the user with the upload steps:
  File Manager > domains > oldpantekakaduna.org.ng > public_html > delete old files > upload zip > Extract > index.html directly in public_html > delete zip > Ctrl + F5.
- Then verify the live site (host `oldpantekakaduna.org.ng` is allowed in this environment): check it serves the new build (compare `site.css?v=` hash and changed content) and that SSL is valid for the domain.
- Never tell the user an update is live until it has been uploaded to the hosting and checked.
- **Always attach the fresh zip (SendUserFile) in the same reply as any website update, without being asked.** The user has asked for this explicitly.
