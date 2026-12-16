# Gathering site with book of condolences: how to set it up

The site is a folder of plain files. No monthly fees. It works the same way as the funeral brochure: visitors sign in with their name, phone and WhatsApp number before they can see anything.

| Page | What it is |
|---|---|
| `index.html` | Sign-in, then the gathering page: when, where, programme, directions, and the latest condolence messages |
| `condolences.html` | The book of condolences: visitors write a message, and everyone's messages are shown below |
| `admin.html` | The family page (passcode): guest list with Excel / CSV / PDF and "copy all numbers", plus every condolence message, a Hide button, and a printable PDF book of condolences |

| Other files | What they are |
|---|---|
| `content.js` | **All the words, names, dates, programme and photo names.** Edit only this for each gathering |
| `core.js`, `style.css`, `gathering.css` | Shared parts: sign-in form, saving, design |
| `images/` | Put the portrait here (JPG or PNG) |
| `google-apps-script/Code.gs` | The small script that saves visitors and messages into a Google Sheet |

## 1. Save visitors and messages into a Google Sheet (about 5 minutes)

1. Go to sheets.google.com and create a blank sheet, e.g. "Gathering guest book". Use a **new** sheet, not the one from the funeral brochure.
2. Menu **Extensions > Apps Script**. Delete what is there and paste everything from `google-apps-script/Code.gs`.
3. On the line `const ADMIN_PASSCODE = "change-me-please";` put your own passcode.
4. **Deploy > New deployment**, type **Web app**. *Execute as*: **Me**, *Who has access*: **Anyone**. Deploy and allow the permissions.
5. Copy the **Web app URL** (ends in `/exec`) into `content.js` as `saveUrl: "https://script.google.com/macros/s/.../exec",`

The sheet gets two tabs by itself: **Visitors** (names and numbers) and **Condolences** (messages).

## 2. Put the site online (free)

Drag the whole `gathering-site` folder onto **Netlify Drop** (app.netlify.com/drop). You get a link like `something.netlify.app`. Share it on WhatsApp or print it as a QR code. To update, drag the folder again.

## 3. Condolence messages

- Messages show on the site as soon as someone writes one. The writer's phone number is never shown on the site; only the family sees it on the admin page.
- To take a message down: on `admin.html` open **Condolences** and press **Hide**, or type `no` in its **Show** column in the sheet.
- **Download book of condolences (PDF)** makes a printable keepsake of all shown messages, oldest first.

## 4. After the gathering: thank-you SMS

On `admin.html` > **Guest book**: **Copy all phone numbers** and paste into the bulk SMS site (Arkesel, Hubtel, mNotify, etc.), or **Download Excel / CSV** and upload that. "Hide repeat numbers" removes people who signed twice.

## Notes
- Until `saveUrl` is set the site runs in preview mode: entries stay on that one phone and two sample messages are shown.
- If a visitor has no data when they sign or write, it is kept on their phone and sent the next time they open the link.
- Anyone with the link can read the messages; only people with the passcode can see phone numbers.
