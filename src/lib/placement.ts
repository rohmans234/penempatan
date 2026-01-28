import type { Santri, Kampus } from './types';

export function runPlacementAlgorithm(santriList: Santri[], kampusList: Kampus[]): Santri[] {
  // Reset previous placements
  const unplacedSantri = santriList.map(s => ({ ...s, campusId: null }));

  const putraSantri = unplacedSantri
    .filter(s => s.gender === 'putra')
    .sort((a, b) => b.score - a.score);

  const putriSantri = unplacedSantri
    .filter(s => s.gender === 'putri')
    .sort((a, b) => b.score - a.score);

  const putraKampus = kampusList.filter(c => c.gender === 'putra' && c.status === 'active' && c.quota > 0);
  const putriKampus = kampusList.filter(c => c.gender === 'putri' && c.status === 'active' && c.quota > 0);

  const kampusPlacements: Record<string, string[]> = kampusList.reduce((acc, kampus) => {
    acc[kampus.id] = [];
    return acc;
  }, {} as Record<string, string[]>);

  // Round-robin placement for putra
  let currentPutraKampusIndex = 0;
  for (const santri of putraSantri) {
    if (putraKampus.length === 0) break;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < putraKampus.length) {
      const kampus = putraKampus[currentPutraKampusIndex];
      if (kampusPlacements[kampus.id].length < kampus.quota) {
        kampusPlacements[kampus.id].push(santri.id);
        santri.campusId = kampus.id;
        placed = true;
      }

      currentPutraKampusIndex = (currentPutraKampusIndex + 1) % putraKampus.length;
      if (!placed && attempts === putraKampus.length -1) {
        break;
      }
      attempts++;
    }
  }

  // Round-robin placement for putri
  let currentPutriKampusIndex = 0;
  for (const santri of putriSantri) {
    if (putriKampus.length === 0) break;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < putriKampus.length) {
      const kampus = putriKampus[currentPutriKampusIndex];
      if (kampusPlacements[kampus.id].length < kampus.quota) {
        kampusPlacements[kampus.id].push(santri.id);
        santri.campusId = kampus.id;
        placed = true;
      }
      
      currentPutriKampusIndex = (currentPutriKampusIndex + 1) % putriKampus.length;
      if (!placed && attempts === putriKampus.length - 1) {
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
