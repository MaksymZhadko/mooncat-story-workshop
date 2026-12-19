/* Account routes use a separate HTTPS origin and a server-only session. */
(function(){
 'use strict';
 const home='https://atlas-crossroads.diperegames.workers.dev';
 const member=location.origin===home;
 window.accessView=()=>'<div class="eyebrow">Crossroads / Member edition</div><h1>GitHub access</h1>'+
 '<div class="grid two"><section class="card"><h2>'+(member?'Member studio':'Request access')+'</h2>'+
 (member?'<p>Your campaigns sync automatically. Open the same approved GitHub account on each device. Return to your account to sign out.</p>':
 '<p>The 18 demos are public. Sign in on GitHub and request cloud saves and the full 108-sheet rules matrix. The project owner approves or declines each request privately.</p>')+
 '<p><a class="button" href="'+home+'/">'+(member?'Open my account':'Continue with GitHub')+' ↗</a></p><p>Never enter a GitHub password or paste a token into ATLAS.</p></section>'+
 '<section class="card"><h2>Keep your saves</h2><p>Open My campaigns on your original member device once. Wait for Synced, then sign in on any other device. If two devices edit one story, look for a separate conflict copy.</p><p>Public demos and offline files stay local. Export a backup there, then use My campaigns → Import backup in the member studio. In Test Lab, use Copy to Studio to save a run.</p><button data-action="go" data-id="lab">Open Test Lab</button></section></div>';
})();
