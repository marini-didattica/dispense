(() => {
  const cards = Array.from(document.querySelectorAll('.option-card'));
  const globalStatus = document.getElementById('global-status');
  const globalText = document.getElementById('global-status-text');
  const hostname = window.location.hostname || 'localhost';

  for (const card of cards) {
    const port = card.dataset.port;
    if (port) card.href = `http://${hostname}:${port}/`;
  }

  function setGlobal(state, text) {
    if (!globalStatus || !globalText) return;
    globalStatus.className = `global-status ${state}`;
    globalText.textContent = text;
  }

  async function refresh() {
    try {
      const response = await fetch('/api/status', { cache: 'no-store' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      const list = Array.isArray(data.options) ? data.options : [];
      let online = 0;

      for (const option of list) {
        const card = document.querySelector(`.option-card[data-id="${option.id}"]`);
        const badge = card?.querySelector('.online-badge');
        const text = badge?.querySelector('.badge-text');
        if (option.online) online += 1;
        if (badge) {
          badge.classList.toggle('is-online', Boolean(option.online));
          badge.classList.toggle('is-offline', !option.online);
        }
        if (text) text.textContent = option.online ? 'online' : 'offline';
      }

      const total = list.length || cards.length;
      if (online === total) {
        setGlobal('is-online', `${online} / ${total} progetti online`);
      } else if (online > 0) {
        setGlobal('is-loading', `${online} / ${total} online · avvio in corso`);
      } else {
        setGlobal('is-loading', 'Avvio delle edizioni…');
      }
    } catch {
      setGlobal('is-offline', 'Orchestratore non raggiungibile');
      for (const badge of document.querySelectorAll('.online-badge')) {
        badge.classList.remove('is-online');
        badge.classList.add('is-offline');
        const text = badge.querySelector('.badge-text');
        if (text) text.textContent = 'offline';
      }
    }
  }

  refresh();
  window.setInterval(refresh, 1500);
})();
