# Decisions and evidence

Existing EditorGuestsPanel already supports real single create/copy/delete; GuestService
owns scope and SecureRandom tokens. Reuse these routes, add bulk/revoke/edit/sent. Existing
public view binds name to token and real template cover; fix draft-vs-published slug use.
Existing EditorMediaLibrary/uploadEditorMedia plus editor override snapshots already persist
owned image references; new quick UI avoids duplicate backend or media schema.
User selected CSV for Excel. No XLSX dependency; browser parser and server row validation
are complementary. Exact duplicate skip + invitation row lock handles concurrent import
retries while preserving manual homonyms. Public opens are requests, not analytics people.
Existing local editor DESIGN.md supplies paper/wine/Inter and44px controls; root PRODUCT
is Admin-oriented, not permission to redesign customer editor. Graph broad query truncated;
actual files inspected to confirm dependencies.
