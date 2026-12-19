# ATLAS 3.14 · OOC continuity

[Open the member archive](https://atlas-crossroads.diperegames.workers.dev/play#ooc). Sign in with GitHub. Bind your public OOC profile URL and display name once. This is a manual source label. OOC does not authenticate an ATLAS session.

1. Unpack ATLAS-Companion.zip and load its folder through the Chromium extensions page in developer mode. Update an existing installation by replacing its files and reloading it.
2. Open the chosen OOC episode or character chat at its newest message. Open its settings sidebar and Memories. In the extension choose **Capture run**. Check the profile URL, display name and ATLAS username. Keep the popup open while earlier messages load.
3. Keep the downloaded JSON private. In **OOC continuity** choose the file, review the source, first and last turns, counts and progress. Add any missing user notes, inventory or stats you can verify. Archive once. Remove the local copy when you no longer need it.
4. **Continue with GM** opens a separate campaign. Review proposed memories and the GM packet. Enter known numeric values before using Local GM. Historical events do not award XP again.

The companion reads rendered English text, including available memories. OOC may change its layout or limit scrollback. Compare the opening, ending and memory counts with the source. Media, inaccessible history, private model state and separate user notes are excluded. Story choices that have not been sent are excluded. This is a one-time snapshot per URL. No background login, publishing or overwrite. There are 100 active slots per account. The encrypted archive is separate. Maximum 8 MB per run, 10,000 messages and 10,000 memories, 20,000 characters per record. Large runs may be archive-only. Downloaded JSON and copied GM packets are plaintext.

## Operator

Apply server/continuity.sql to the member DB before deploying the bundled server/worker.mjs. The member shell uses the existing studio313 release. Keep APP_WRAP_KEY and SAVE_KEY unchanged. Do not commit archives, OAuth secrets or campaign data.

For optional Google sign-in, register a Google OAuth web application with the exact redirect https://atlas-crossroads.diperegames.workers.dev/google/callback and use the one-time encrypted owner registration form on Account, or store GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET as Worker secrets. The Account dashboard enables linking only when both exist. Sign in via GitHub first. A verified Google subject can be linked to one approved member. Disconnect ends all member sessions. Sign-in never matches by email or display name.
