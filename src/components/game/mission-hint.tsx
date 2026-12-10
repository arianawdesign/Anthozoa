import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Lightbulb, Radio, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { requestMissionHint } from '@/lib/reef-hints.functions';

export function MissionHint({ region }: { region: number }) {
  const askMentor = useServerFn(requestMissionHint);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState('');
  const [error, setError] = useState('');
  const request = async () => {
    if (loading) return;
    setOpen(true);
    if (hint) return;
    setLoading(true);
    setError('');
    try {
      const result = await askMentor({ data: { region } });
      setHint(result.hint);
      setError(result.error);
    } catch {
      setError('Mentor comms are unavailable. Your expedition is unchanged; try again when ready.');
    } finally {
      setLoading(false);
    }
  };
  return <div className="mission-hint">
    <Button variant="ghost" size="sm" onClick={() => open ? setOpen(false) : void request()} aria-expanded={open} aria-controls={`mission-hint-${region}`}>
      <Lightbulb />{open ? 'HIDE HINT' : 'ASK FOR A HINT'}<span>OPTIONAL</span>
    </Button>
    {open && <div id={`mission-hint-${region}`} className="hint-comms" aria-live="polite" aria-busy={loading}>
      <div className="hint-heading"><Radio /><span>DR. ARIANA WHITE / AI COMMS</span><Button variant="ghost" size="icon" aria-label="Close mission hint" onClick={() => setOpen(false)}><X /></Button></div>
      <p>{loading ? 'Contacting your mentor…' : error || hint}</p>
      {error && <Button variant="outline" size="sm" onClick={() => void request()}>TRY AGAIN</Button>}
    </div>}
  </div>;
}