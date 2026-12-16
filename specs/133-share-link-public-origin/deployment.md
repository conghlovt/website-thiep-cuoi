# Public sharing origin

The owner supplied `lovea.vn`. Local Vite configuration now sets `LOVEA_PUBLIC_ORIGIN=https://lovea.vn`. On 2026-12-08, DNS resolution for both apex and www failed from this environment, and HTTPS could not be reached. Hosting/DNS/TLS deployment remains pending; changing the generated URL alone does not publish the local website. Production must also receive `LOVEA_PUBLIC_ORIGIN=https://lovea.vn` in its runtime environment.

Localhost and private network addresses cannot be fetched by Messenger/Zalo crawlers. A publicly reachable HTTPS website and its image endpoints are required. This change does not deploy or expose the local server.

For Vite development/build, set `LOVEA_PUBLIC_ORIGIN=https://your-domain.example` in `fe/web/.env.local`, then restart Vite. `VITE_PUBLIC_ORIGIN` is also supported. Do not enter a path, query or credentials.

For the production Node server (`npm start`), set `LOVEA_PUBLIC_ORIGIN` in the server environment. Route public traffic to that server, including `/thiep/*` and `/api/*`; static-only hosting does not generate invitation metadata. Configure `LOVEA_API_INTERNAL_URL` if the API is elsewhere.

The configured origin is injected into the first HTML response and used by editor, dashboard and guest share links. Guest tokens remain on guest links; canonical metadata excludes them. HTTPS images include secure Open Graph metadata. Public image HEAD requests have the same publication checks as GET; private uploads remain protected.

Validation: 16 backend tests, 6 Node metadata/origin tests, TypeScript build and lint completed. Lint retains existing warnings. Actual supplied slug returned metadata 200 and its JPEG returned anonymous GET/HEAD 200 after restarting the local API. The legacy published description remains the template title where its snapshot has no invitation wording; publishing updated invitation wording will use that value.

External platform preview verification remains pending the user's public HTTPS address. No customer invitation was republished or modified for testing.
