'use client';

import { useEffect, useState } from 'react';
import { SalePhase, salePhaseAt } from './pricing';

const PHASES: SalePhase[] = ['before', 'presale', 'launch', 'open', 'regular'];

/**
 * The sale phase, computed in the visitor's browser so the static page flips
 * price at the exact minute without a redeploy. Null until mounted, so the
 * server render never bakes in a price. Outside production, `?fase=` forces a
 * phase (before | presale | launch | open | regular) to preview each state.
 */
export const useSalePhase = (): SalePhase | null => {
  const [phase, setPhase] = useState<SalePhase | null>(null);
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get('fase') as SalePhase | null;
    if (process.env.NODE_ENV !== 'production' && forced && PHASES.includes(forced)) {
      setPhase(forced);
      return;
    }
    const tick = () => setPhase(salePhaseAt(new Date()));
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return phase;
};

