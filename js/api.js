// GitHub Pages and local previews use only the public story bundled below.
// Switch to the real, same-origin contract on localhost with ?connected.
const storyAPI = (() => {
  const preview = location.hostname.endsWith('.github.io') ||
    document.documentElement.hasAttribute('data-local-preview') ||
    location.protocol === 'file:' ||
    (['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) &&
      !new URLSearchParams(location.search).has('connected'));

  const sample = {
    reasons: [
      'I love the little pause before you laugh, when you’re trying so hard to keep a straight face.',
      'I love how you remember tiny things I said in passing. With you, I feel heard.',
      'I love that a five-minute call with you can turn into the best hour of my day.',
      'I love your kindness, especially in the little moments when you think nobody is looking.',
      'I love how safe it feels to be quiet with you. Even the silence feels warm.',
      'I love the way you make me look forward to ordinary things, like finding out what you had for lunch.'
    ],
    letter: `I wish I could put this Christmas night in an envelope. I’d tuck in the glow from every little window, a snowflake, and that quiet moment just before you open a present.

What I really want is to sit beside you, share a blanket and listen to you tell me about your day. I miss the sound of your laugh most of all.

Until I can hold your hand again, here’s a little world I made for you. Every light in it is a time I thought of you.

I miss you, I love you.

Merry Christmas, my beautiful girl.`
  };

  async function loadStory() {
    if (preview) return sample;
    const response = await fetch('/api/content', {
      credentials: 'same-origin', mode: 'same-origin', redirect: 'error',
      cache: 'no-store', signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error('Unable to load story');
    const result = await response.json();
    const validText = value => typeof value === 'string' && value.trim().length > 0;
    if (!validText(result.letter) || !Array.isArray(result.reasons) ||
        result.reasons.length !== 6 || !result.reasons.every(validText)) {
      throw new Error('Invalid story');
    }
    return result;
  }

  return {preview, loadStory};
})();
