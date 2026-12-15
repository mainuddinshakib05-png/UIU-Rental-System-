UIU RENT — UPDATED SOURCE PACKAGE

Updates included:
- Owner property form supports selecting up to 5 photos at once.
- Selected photos show thumbnail previews before the listing is submitted.
- Images are resized/compressed in the browser to reduce storage usage.
- First selected photo is used as the listing cover image; all selected photos are saved in the listing's images array.
- Owner password is no longer stored as readable plaintext in app.js; the demo compares a SHA-256 digest.
- Removed the public Preview admin shortcut and stopped admin.html from auto-promoting visitors.
- landlord.html now checks the signed-in role and owner email before showing the owner workspace.

IMPORTANT SECURITY LIMITATION:
This is still a static front-end prototype. A password hash and localStorage role check are not real authentication: visitors can inspect client-side code or alter browser storage. Do not use this to protect real owner data. For production, connect Supabase Auth (or another server-side authentication service) and enforce owner access with database Row Level Security/server-side authorization. The owner password was shared in chat and should be changed if it is used anywhere else.

PROJECT FILES:
This package contains the 11 source files that were uploaded. The separate assets/ directory referenced by the HTML/CSS was not included in the uploaded files, so copy your original assets/ folder beside these files to restore logos, icons and bundled images.

To test locally:
1. Extract the ZIP.
2. Put your original assets/ folder in the extracted project folder.
3. Open index(2).html in a browser, or run a local server (recommended).
4. Open Owner login from the login page. After login, open Properties & rent and add a listing with up to 5 photos.
