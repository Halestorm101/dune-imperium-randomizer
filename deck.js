'use strict';

// Card names, copy counts, and theme tags derived from DuneBlend's Imperium inventory.
const imperiumCards = [
  ["base", "Arrakis Recruiter", 2, []],
  ["base", "Assassination Mission", 2, []],
  ["base", "Bene Gesserit Initiate", 2, ["gesserit"]],
  ["base", "Bene Gesserit Sister", 3, ["gesserit"]],
  ["base", "Carryall", 1, []],
  ["base", "Chani", 1, ["fremen"]],
  ["base", "CHOAM Directorship", 1, []],
  ["base", "Crysknife", 1, ["fremen"]],
  ["base", "Dr. Yueh", 1, []],
  ["base", "Duncan Idaho", 1, []],
  ["base", "Fedaykin Death Commando", 2, ["fremen"]],
  ["base", "Firm Grip", 1, ["emperor"]],
  ["base", "Fremen Camp", 2, ["fremen"]],
  ["base", "Gene Manipulation", 2, ["gesserit"]],
  ["base", "Guild Administrator", 2, ["guild"]],
  ["base", "Guild Ambassador", 1, ["guild"]],
  ["base", "Guild Bankers", 1, ["guild"]],
  ["base", "Gun Thopter", 2, []],
  ["base", "Gurney Halleck", 1, []],
  ["base", "Imperial Spy", 2, ["emperor"]],
  ["base", "Kwisatz Haderach", 1, ["gesserit"]],
  ["base", "Lady Jessica", 1, ["gesserit"]],
  ["base", "Liet Kynes", 1, ["fremen", "emperor"]],
  ["base", "Missionaria Protectiva", 2, ["gesserit"]],
  ["base", "Opulence", 1, ["emperor"]],
  ["base", "Other Memory", 1, ["gesserit"]],
  ["base", "Piter De Vries", 1, []],
  ["base", "Power Play", 3, []],
  ["base", "Reverend Mother Mohiam", 1, ["gesserit", "emperor"]],
  ["base", "Sardaukar Infantry", 2, ["emperor"]],
  ["base", "Sardaukar Legion", 2, ["emperor"]],
  ["base", "Scout", 2, []],
  ["base", "Shifting Allegiances", 2, []],
  ["base", "Sietch Reverend Mother", 1, ["fremen", "gesserit"]],
  ["base", "Smuggler's Thopter", 2, ["guild"]],
  ["base", "Space Travel", 2, ["guild"]],
  ["base", "Spice Hunter", 2, ["fremen"]],
  ["base", "Spice Smugglers", 2, ["guild"]],
  ["base", "Stilgar", 1, ["fremen"]],
  ["base", "Test of Humanity", 1, ["gesserit"]],
  ["base", "The Voice", 2, ["gesserit"]],
  ["base", "Thufir Hawat", 1, []],
  ["base", "Worm Riders", 2, ["fremen"]],
  ["ix", "Appropriate", 1, ["trade", "emperor"]],
  ["ix", "Bounty Hunter", 1, []],
  ["ix", "CHOAM Delegate", 1, ["trade"]],
  ["ix", "Court Intrigue", 1, ["emperor"]],
  ["ix", "Desert Ambush", 1, ["fremen"]],
  ["ix", "Embedded Agent", 1, ["gesserit"]],
  ["ix", "Esmar Tuek", 1, ["trade", "guild"]],
  ["ix", "Freighter Fleet", 2, ["trade"]],
  ["ix", "Full-Scale Assault", 1, ["trade", "emperor"]],
  ["ix", "Guild Accord", 1, ["trade", "guild"]],
  ["ix", "Guild Chief Administrator", 1, ["trade", "guild"]],
  ["ix", "Imperial Bashar", 1, ["emperor"]],
  ["ix", "Imperial Shock Trooper", 1, ["emperor"]],
  ["ix", "In the Shadows", 2, ["trade", "gesserit"]],
  ["ix", "Ix-Guild Compact", 1, ["trade", "guild"]],
  ["ix", "Ixian Engineer", 2, ["trade"]],
  ["ix", "Jamis", 1, ["fremen"]],
  ["ix", "Landing Rights", 1, ["trade", "guild"]],
  ["ix", "Local Fence", 1, []],
  ["ix", "Negotiated Withdrawal", 2, []],
  ["ix", "Satellite Ban", 1, ["fremen", "guild"]],
  ["ix", "Sayyadina", 1, ["fremen", "gesserit"]],
  ["ix", "Shai-Hulud", 1, ["fremen"]],
  ["ix", "Spice Trader", 1, ["fremen"]],
  ["ix", "Treachery", 2, ["trade"]],
  ["ix", "Truthsayer", 2, ["gesserit", "emperor"]],
  ["ix", "Water Peddler", 1, ["trade"]],
  ["ix", "Web of Power", 1, ["gesserit"]],
  ["ix", "Weirding Way", 1, ["gesserit"]],
  ["immortality", "Bene Tleilax Lab", 1, ["research"]],
  ["immortality", "Bene Tleilax Researcher", 1, ["research"]],
  ["immortality", "Blank Slate", 1, ["research"]],
  ["immortality", "Clandestine Meeting", 1, ["research", "gesserit"]],
  ["immortality", "Corrupt Smuggler", 1, ["fremen", "research", "guild"]],
  ["immortality", "Dissecting Kit", 2, ["research"]],
  ["immortality", "For Humanity", 1, ["gesserit"]],
  ["immortality", "High Priority Travel", 2, ["guild"]],
  ["immortality", "Imperium Ceremony", 1, ["guild", "emperor"]],
  ["immortality", "Interstellar Conspiracy", 1, ["research"]],
  ["immortality", "Keys to Power", 1, ["gesserit", "guild"]],
  ["immortality", "Lisan Al Gaib", 1, ["fremen", "gesserit"]],
  ["immortality", "Long Reach", 1, ["gesserit"]],
  ["immortality", "Occupation", 1, ["guild"]],
  ["immortality", "Organ Merchants", 1, ["research"]],
  ["immortality", "Planned Coupling", 2, ["research", "gesserit"]],
  ["immortality", "Replacement Eyes", 1, ["research"]],
  ["immortality", "Sardaukar Quartermaster", 1, ["research", "emperor"]],
  ["immortality", "Shadout Mapes", 1, ["fremen"]],
  ["immortality", "Show of Strength", 1, ["fremen", "research", "emperor"]],
  ["immortality", "Spiritual Fervor", 2, ["research"]],
  ["immortality", "Stillsuit Manufacturer", 1, ["fremen"]],
  ["immortality", "Throne Room Politics", 1, ["gesserit", "emperor"]],
  ["immortality", "Tleilaxu Master", 2, ["research"]],
  ["immortality", "Tleilaxu Surgeon", 1, ["research"]],
];

const deckBoxes = [
  { id: 'base', label: 'Base game', target: 40 },
  { id: 'ix', label: 'Rise of Ix', target: 25, mark: 'rise-of-ix' },
  { id: 'immortality', label: 'Immortality', target: 23, mark: 'immortality' },
];

function drawImperiumDeck(mode, useIx, useImmortality) {
  return deckBoxes.filter(({id}) =>
    id === 'base' || (id === 'ix' ? useIx : useImmortality)
  ).map(box => {
    const pool = imperiumCards.filter(([id]) => id === box.id);
    const selected = new Map();
    const remaining = [];

    for (const [, name, count, tags] of pool) {
      if (mode === 'standard' || tags.includes(mode)) {
        selected.set(name, count);
      } else {
        for (let copy = 0; copy < count; copy++) remaining.push(name);
      }
    }

    if (mode !== 'standard') {
      const featuredCount = [...selected.values()].reduce((sum, count) => sum + count, 0);
      for (let slot = featuredCount; slot < box.target; slot++) {
        const index = Math.floor(Math.random() * remaining.length);
        const [name] = remaining.splice(index, 1);
        selected.set(name, (selected.get(name) ?? 0) + 1);
      }
    }

    return {
      label: box.label,
      mark: box.mark,
      total: [...selected.values()].reduce((sum, count) => sum + count, 0),
      cards: [...selected].sort(([a], [b]) => a.localeCompare(b)),
    };
  });
}
