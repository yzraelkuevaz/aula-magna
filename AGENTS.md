<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- All schema changes go through the Lovable Database migration tool (Drizzle). The seven app tables predate it, so only additive changes are allowed and existing tables must never be dropped, renamed, or recreated.
- Check connection configuration through the generated client's initialization, not independent environment reads; hosted builds bind configuration to the client.
- Keep roster deletion in one owner-filtered database statement; preserve profile and evaluation files through existing foreign keys, then remove only returned owner-prefixed photos so cleanup cannot delete another teacher's files.
- Use Firebase's messaging-only worker (no app-shell caching) and the connector gateway for pushes; server sends must derive recipients from authenticated ownership or verified institutional roles, never client-supplied user IDs.
