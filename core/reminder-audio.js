/** A running service worker has no DOM audio. Reuse one short-lived audio document. */
export function createReminderPlayer(api) {
  let creating = null;
  async function ensureDocument() {
    if (creating) return creating;
    creating = (async () => {
      const documentUrl = api.runtime.getURL('audio/offscreen.html');
      const contexts = await api.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'], documentUrls: [documentUrl] });
      if (!contexts.length) {
        await api.offscreen.createDocument({
          url: 'audio/offscreen.html', reasons: ['AUDIO_PLAYBACK'],
          justification: 'Play the locally bundled sound when a scheduled Adhkari reminder is due.'
        });
      }
    })();
    try { await creating; } finally { creating = null; }
  }
  return async function playReminder(volume) {
    await ensureDocument();
    const answer = await api.runtime.sendMessage({ target: 'adhkari:audio', type: 'play-reminder', volume });
    if (!answer?.ok) throw new Error(answer?.error || 'Reminder sound did not start');
    return true;
  };
}
