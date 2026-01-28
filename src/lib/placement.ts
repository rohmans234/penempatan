import type { Santri, Campus } from './types';

export function runPlacementAlgorithm(santriList: Santri[], campusList: Campus[]): Santri[] {
  // Reset previous placements
  const unplacedSantri = santriList.map(s => ({ ...s, campusId: null }));

  const putraSantri = unplacedSantri
    .filter(s => s.gender === 'putra')
    .sort((a, b) => b.score - a.score);

  const putriSantri = unplacedSantri
    .filter(s => s.gender === 'putri')
    .sort((a, b) => b.score - a.score);

  const putraCampuses = campusList.filter(c => c.gender === 'putra' && c.status === 'active' && c.quota > 0);
  const putriCampuses = campusList.filter(c => c.gender === 'putri' && c.status === 'active' && c.quota > 0);

  const campusPlacements: Record<string, string[]> = campusList.reduce((acc, campus) => {
    acc[campus.id] = [];
    return acc;
  }, {} as Record<string, string[]>);

  // Round-robin placement for putra
  let currentPutraCampusIndex = 0;
  for (const santri of putraSantri) {
    if (putraCampuses.length === 0) break;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < putraCampuses.length) {
      const campus = putraCampuses[currentPutraCampusIndex];
      if (campusPlacements[campus.id].length < campus.quota) {
        campusPlacements[campus.id].push(santri.id);
        santri.campusId = campus.id;
        placed = true;
      }

      currentPutraCampusIndex = (currentPutraCampusIndex + 1) % putraCampuses.length;
      if (!placed && attempts === putraCampuses.length -1) {
        break;
      }
      attempts++;
    }
  }

  // Round-robin placement for putri
  let currentPutriCampusIndex = 0;
  for (const santri of putriSantri) {
    if (putriCampuses.length === 0) break;

    let placed = false;
    let attempts = 0;

    while (!placed && attempts < putriCampuses.length) {
      const campus = putriCampuses[currentPutriCampusIndex];
      if (campusPlacements[campus.id].length < campus.quota) {
        campusPlacements[campus.id].push(santri.id);
        santri.campusId = campus.id;
        placed = true;
      }
      
      currentPutriCampusIndex = (currentPutriCampusIndex + 1) % putriCampuses.length;
      if (!placed && attempts === putriCampuses.length - 1) {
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
