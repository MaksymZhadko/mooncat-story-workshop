/* Account routes use a separate HTTPS origin and a server-only session. */
(function(){
 'use strict';
 const home='https://atlas-crossroads.diperegames.workers.dev';
 const member=location.origin===home;
 window.accessView=()=>'<div class="eyebrow">Crossroads / Member edition</div><h1>GitHub access</h1>'+
 '<div class="grid two"><section class="card"><h2>'+(member?'Member studio':'Request access')+'</h2>'+
 (member?'<p>You opened the protected edition. Return to your account to review access or sign out.</p>':
 '<p>The 18 demos are public. Sign in on GitHub and request the full 65-sheet rules matrix. The project owner approves or declines each request privately.</p>')+
 '<p><a class="button" href="'+home+'/">'+(member?'Open my account':'Continue with GitHub')+' ↗</a></p><p>Never enter a GitHub password or paste a token into ATLAS.</p></section>'+
 '<section class="card"><h2>Keep your saves</h2><p>Each site has separate browser storage. Export a backup before moving between the public, member and offline editions. Use My campaigns → Import backup at the destination.</p><p>Sign-in controls member files. Saves stay on this device. Use separate browser profiles on shared devices.</p><button data-action="go" data-id="lab">Open Test Lab</button></section></div>';
})();
