import { AlignJustify, AlignLeft } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function JustifyToggle({
  storageKey = 'istituto-justify',
}: {
  storageKey?: string;
}) {
  const [isOn, setIsOn] = useState(() => document.documentElement.dataset.justify !== 'false');

  useEffect(() => {
    setIsOn(document.documentElement.dataset.justify !== 'false');
  }, [storageKey]);

  function toggle() {
    const next = !isOn;
    setIsOn(next);
    document.documentElement.dataset.justify = next ? 'true' : 'false';
    try {
      localStorage.setItem(storageKey, next ? 'true' : 'false');
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent('justify-change', { detail: next }));
  }

  return (
    <button
      type="button"
      className="justify-toggle"
      data-justify-toggle
      onClick={toggle}
      aria-pressed={isOn}
      aria-label="Attiva o disattiva il testo giustificato"
      title={isOn ? 'Testo giustificato: clicca per a bandiera' : 'Testo a bandiera: clicca per giustificato'}
    >
      {isOn ? <AlignJustify size={15} /> : <AlignLeft size={15} />}
      <span>{isOn ? 'Giustificato' : 'A bandiera'}</span>
    </button>
  );
}
