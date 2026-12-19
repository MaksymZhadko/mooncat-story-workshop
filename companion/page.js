/* Passed to executeScript as a standalone function. Recheck the exact top-level
   page inside the isolated world before reading or inserting any excerpt. */
async function storyPage(action, expected = '', text = '', expiry = 0) {
  const fail = error => ({error});
  const {origin, pathname, href, hash} = location;
  if (window !== window.top || document.prerendering) return fail('Open the story in its own tab.');
  const ooc = ['https://ooc.ai','https://www.ooc.ai'].includes(origin);
  const atlas = origin === 'https://atlas-crossroads.diperegames.workers.dev' && pathname === '/play' && hash === '#publish';
  const episode = pathname.match(/^\/story\/([0-9a-f]{24})(?:\/episode\/[0-9a-f]{24})?\/?$/i);
  const builder = pathname.match(/^\/builder\/story(?:\/([0-9a-f]{24}))?\/?$/i);
  if (!atlas && !(ooc && (episode || builder))) return fail('Open an OOC story or story editor, or the ATLAS member Publish tab.');
  const site = atlas ? 'ATLAS' : 'OOC';
  const account = () => atlas ? document.getElementById('edition-label')?.textContent?.trim() : '';
  const member = account();
  const story = () => atlas ? document.getElementById('op-reply')?.dataset.atlasTarget || '' : '';
  const branch = story();
  if (atlas && (!/^@[A-Za-z0-9-]{1,39}$/.test(member || '') || !/^CMP\d{6,}\/BRN\d{6,}$/.test(branch))) {
    return fail('Sign in, choose the campaign and open the final Publish review in ATLAS.');
  }
  const fingerprint = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',
    new TextEncoder().encode(JSON.stringify([href, member, branch]))))).join('.');
  if (location.href !== href || member !== account() || branch !== story() || (expected && expected !== fingerprint))
    return fail('The account, page or story changed. Clear this transfer and start again.');
  const id = episode?.[1] || builder?.[1];
  const result = {site, origin, member, fingerprint, link: id ? 'https://ooc.ai/story/' + id : ''};
  if (action === 'inspect') return result;
  if (!expected || Date.now() >= expiry || document.visibilityState !== 'visible') return fail('Transfer expired or tab changed.');
  const field = document.activeElement;
  const area = field instanceof HTMLTextAreaElement;
  const sensitive = /password|passcode|passphrase|passkey|private.key|api.key|token|secret|credit.card|security.code|authenticat|recovery.code|one.time.code|email|login|otp|credential/i;
  const unsafe = el => !el || !!el.closest('[hidden],[inert],[aria-hidden="true"]') ||
    sensitive.test(['id','name','autocomplete','aria-label','placeholder'].map(k => el.getAttribute(k) || '').join(' ')) ||
    !!el.closest('form')?.querySelector('input[type="password"]');
  if (unsafe(field) || field.matches('input,select,iframe,[contenteditable]:not([contenteditable="false"])') || field.isContentEditable)
    return fail('Select ordinary story text or place the cursor in a plain story textarea.');
  if (action === 'selection') {
    let value;
    if (area) value = field.value.slice(field.selectionStart, field.selectionEnd);
    else {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount !== 1 || selection.isCollapsed) return fail('Select a passage first.');
      const range = selection.getRangeAt(0);
      const node = range.commonAncestorContainer;
      const parent = node.nodeType === 1 ? node : node.parentElement;
      if (unsafe(parent) || parent.isContentEditable || parent.closest('textarea,input,select,form [contenteditable]'))
        return fail('Select only plain story text.');
      value = selection.toString();
    }
    if (!value.trim() || value.length > 8000) return fail('Select between 1 and 8,000 characters.');
    return {...result, text:value};
  }
  if (action !== 'insert' || !area || field.disabled || field.readOnly || !field.getClientRects().length ||
      (atlas && field !== document.getElementById('op-reply')))
    return fail(atlas ? 'Expand the OOC reply section and click inside its textarea.' : 'Place your cursor inside an editable OOC story textarea.');
  if (field.selectionStart !== field.selectionEnd) return fail('Click once in the destination. Selected text cannot be replaced.');
  if (!text.trim() || text.length > 8000 || (field.maxLength >= 0 && field.value.length + text.length > field.maxLength))
    return fail('The selected passage will not fit. Shorten the excerpt.');
  const caret = field.selectionStart;
  field.setRangeText(text, caret, caret, 'end');
  field.dispatchEvent(new Event('input',{bubbles:true}));
  return {inserted:true};
}
if (typeof module !== 'undefined') module.exports = storyPage;
