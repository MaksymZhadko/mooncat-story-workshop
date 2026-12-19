/* This worker's sole job is to forget an expired transfer. Browsers may delay
   alarms while asleep. The popup checks the deadline again on every access. */
chrome.alarms.onAlarm.addListener(async alarm => {
  if (!alarm.name.startsWith('handoff-')) return;
  const {handoff} = await chrome.storage.session.get('handoff');
  if (handoff && alarm.name === 'handoff-' + handoff.id && Date.now() >= handoff.expires) {
    await chrome.storage.session.remove('handoff');
  }
});
