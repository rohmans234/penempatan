import type { Santri, Kulliyah } from './types';

export function runPlacementAlgorithm(santriList: Santri[], kulliyahList: Kulliyah[]): Santri[] {
  // Reset previous placements
  const unplacedSantri = santriList.map(s => ({ ...s, campusId: null }));

  const putraSantri = unplacedSantri
    .filter(s => s.gender === 'putra')
    .sort((a, b) => b.score - a.score);

  const putriSantri = unplacedSantri
    .filter(s => s.gender === 'putri')
    .sort((a, b) => b.score - a.score);

  const putraKulliyat = kulliyahList.filter(c => c.gender === 'putra' && c.status === 'active' && c.quota > 0);
  const putriKulliyat = kulliyahList.filter(c => c.gender === 'putri' && c.status === 'active' && c.quota > 0);

  const kulliyahPlacements: Record<string, string[]> = kulliyahList.reduce((acc, kulliyah) => {
    acc[kulliyah.id] = [];
    return acc;
  }, {} as Record<string, string[]>);

  // Round-robin placement for putra
  let currentPutraKulliyahIndex = 0;
  for (const santri of putraSantri) {
    if (putraKulliyat.length === 0) break;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < putraKulliyat.length) {
      const kulliyah = putraKulliyat[currentPutraKulliyahIndex];
      if (kulliyahPlacements[kulliyah.id].length < kulliyah.quota) {
        kulliyahPlacements[kulliyah.id].push(santri.id);
        santri.campusId = kulliyah.id;
        placed = true;
      }

      currentPutraKulliyahIndex = (currentPutraKulliyahIndex + 1) % putraKulliyat.length;
      if (!placed && attempts === putraKulliyat.length -1) {
        break;
      }
      attempts++;
    }
  }

  // Round-robin placement for putri
  let currentPutriKulliyahIndex = 0;
  for (const santri of putriSantri) {
    if (putriKulliyat.length === 0) break;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < putriKulliyat.length) {
      const kulliyah = putriKulliyat[currentPutriKulliyahIndex];
      if (kulliyahPlacements[kulliyah.id].length < kulliyah.quota) {
        kulliyahPlacements[kulliyah.id].push(santri.id);
        santri.campusId = kulliyah.id;
        placed = true;
      }
      
      currentPutriKulliyahIndex = (currentPutriKulliyahIndex + 1) % putriKulliyat.length;
      if (!placed && attempts === putriKulliyat.length - 1) {
        break;
      }
      attempts++;
    }
  }

  const updatedSantri = [...putraSantri, ...putriSantri].sort((a, b) => parseInt(a.id.substring(1)) - parseInt(b.id.substring(1)));

  const originalIds = new Set(updatedSantri.map(s => s.id));
  const otherSantri = santriList.filter(s => !originalIds.has(s.id));
  
  return [...updatedSantri, ...otherSantri];
}
