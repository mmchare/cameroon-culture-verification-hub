<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- The app must stay deployable on Vercel: use only the browser backend client and portable auth (email/password); do not use the Lovable OAuth broker. Groq document description and the homepage information chatbot call Groq only from server functions and require the server-only GROQ_API_KEY in Vercel env. Why: the user will host on Vercel without exposing the API key.
- Certificate verification goes through the `verify_certificate` database function; the certificates table is readable only by admins. Why: the public can check one reference without listing all holders.
- Collector workflows use browser-client queries with owner/admin database policies and private, owner-prefixed attachments; an insert trigger verifies attachment ownership. Why: dossiers must remain portable and confidential.
- Collector requests do not issue certificates or establish legal ownership automatically. Why: a submitted dossier and a successful payment are not an administrative decision.
- Collector requests have no upfront price or checkout: admins reply in `request_replies` (visible to the owner) and may attach an https payment link after review. Contact form inserts into `contact_messages` (anon insert-only, admin read). Why: fees depend on each dossier.
- The legacy sandbox payment route is unlinked; if revived, collector payments remain sandbox-only: the owner-scoped database function recomputes amounts and records `test_paid`; the local simulator supports Mobile Money and a fictitious card, with no provider calls or automatic Stripe fallback. Future live checkout must use a portable hosted provider checkout and verified server-side payment status. Why: prevent accidental live collection while a suitable merchant account is not connected.
- Document records: admins upload originals to a private bucket; Groq (called from an admin-checked server function) only drafts the description; the public reads published records solely via `verify_document(ref)`, never notes or files. Why: portable to Vercel, human review before publication, confidential originals.
- Homepage chatbot: public questions are length- and history-limited, throttled per server instance, and sent to Groq with a fixed, site-specific prompt; the API key is never sent to the browser. Why: answer basic visitor questions while keeping provider credentials private and limiting accidental overuse.

- Public page metadata uses the shared SEO helper; canonical links belong to leaf routes only. Why: keep page identity consistent without duplicated head tags.
- The sitemap derives public URLs from required route staticData.sitemap decisions; private account, admin, auth and checkout pages are excluded. Why: new public pages stay discoverable without exposing confidential workflows.
- Request inbox indicators derive from persisted request replies, not payment status; browser queries retain owner/admin policies. Why: a reply or a payment link must not imply certification or a confirmed payment.
- Institutional presentation lives in the public About leaf route using the shared Shell and SEO helper. Why: presentation stays independently navigable and discoverable without duplicating shared navigation.
- Institutional directory records live in a browser-safe data module with official source URLs and dated role context, rendered separately from site membership. Why: published institutional positions do not establish endorsement or a role on this portal.
