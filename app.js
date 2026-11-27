'use strict';

const base = [
  ['Paul Atreides', false], ['Duke Leto Atreides', true],
  ['Baron Vladimir Harkonnen', true], ['Glossu “The Beast” Rabban', true],
  ['Count Ilban Richese', true], ['Helena Richese', false],
  ['Earl Memnon Thorvald', true], ['Countess Ariana Thorvald', true],
].map(([name, rival]) => ({ name, rival, box: 'Base game' }));
const ix = [
  ['Archduke Armand Ecaz', false], ['Ilesa Ecaz', false],
  ['“Princess” Yuna Moritani', false], ['Viscount Hundro Moritani', true],
  ['Prince Rhombur Vernius', true], ['Tessia Vernius', false],
].map(([name, rival]) => ({ name, rival, box: 'Rise of Ix' }));
const roles = ['Human Player', 'Rival 1 · on your left · acts first', 'Rival 2'];
const levels = ['Mercenary', 'Sardaukar', 'Mentat', 'Kwisatz Haderach'];
const rules = [
  ['Human Player’s extra resources', '1 Solari + 1 spice', 'None', 'None', 'None'],
  ['Mentat space cost', '2 Solari', '5 Solari', '5 Solari', '5 Solari'],
  ['Starting troops per Rival', '0', '3', '3', '3'],
  ['Conflict cards above Rival Swordmasters', '5', '4', '3', '3'],
  ['Starting Intrigue per Rival', '0', '1', '1', '1'],
  ['Expert Troop Deployment', 'Off', 'Off', 'On', 'On'],
  ['Human Player can gain a Swordmaster', 'Yes', 'Yes', 'Yes', 'No'],
];

const byId = id => document.getElementById(id);
const form = byId('options');
const difficulty = byId('difficulty');
const result = byId('result');
const lineup = byId('lineup');
const status = byId('status');
const deckMode = byId('deck-mode');
const deckDetails = byId('deck-details');
const redrawDeck = byId('redraw-deck');
let seats = [];

function renderDeck({useIx, useImmortality}) {
  deckMode.querySelector('[value="trade"]').disabled = !useIx;
  deckMode.querySelector('[value="research"]').disabled = !useImmortality;
  if (deckMode.selectedOptions[0].disabled) deckMode.value = 'rotation';

  const mode = deckMode.value;
  const groups = drawImperiumDeck(mode, useIx, useImmortality);
  const total = groups.reduce((sum, group) => sum + group.total, 0);
  const breakdown = groups.map(group => `${group.total} ${group.label}`).join(' · ');
  const descriptions = {
    standard: 'Shuffle all Imperium cards from your enabled boxes.',
    rotation: 'Draw a smaller mix from each enabled box.',
    fremen: 'Keep all Fremen-affiliated cards and fill the rest with a random mix.',
    trade: 'Keep cards tagged for Shipping, Tech, or Unload and fill the rest with a random mix. Requires Rise of Ix.',
    research: 'Keep cards tagged for Research or Graft and fill the rest with a random mix. Requires Immortality.',
    gesserit: 'Keep all Bene Gesserit-affiliated cards and fill the rest with a random mix.',
    guild: 'Keep all Spacing Guild-affiliated cards and fill the rest with a random mix.',
    emperor: 'Keep all Emperor-affiliated cards and fill the rest with a random mix.',
  };
  byId('deck-summary').textContent = `${total} cards · ${breakdown}. ${descriptions[mode]}`;
  deckDetails.hidden = redrawDeck.hidden = mode === 'standard';
  deckDetails.open = mode !== 'standard';
  byId('deck-cards').innerHTML = mode === 'standard' ? '' : groups.map(({label, total, cards, mark}) => `
    <section>
      <h3 class="deck-box-heading">
        <span>${label} · ${total} cards</span>
        ${mark
          ? `<span class="deck-set-mark" data-mark="${mark}" role="img" aria-label="${label} card set mark"><i></i><i></i>${mark === 'immortality' ? '<i></i>' : ''}</span>`
          : ''}
      </h3>
      <ul role="list">${cards.map(([name, count]) => `
        <li><span class="deck-copy-count">${count} ×</span><span>${name}</span></li>`).join('')}</ul>
    </section>`).join('');
}

function settings() {
  const useIx = byId('ix').checked;
  const useImmortality = byId('imm').checked;
  const epic = useIx && byId('epic').checked;
  return {
    useIx, useImmortality, epic, level: Number(difficulty.value),
    churn: byId('churn').checked,
    brutal: byId('brutal').checked,
    eleven: !epic && byId('eleven').checked,
  };
}

const pick = pool => pool[Math.floor(Math.random() * pool.length)];
const leaderPool = useIx => useIx ? [...base, ...ix] : base;

function generate(useIx) {
  const leaders = leaderPool(useIx);
  const selected = [];
  return roles.map((role, index) => {
    const leader = pick(leaders.filter(entry =>
      (!index || entry.rival) && !selected.some(seat => seat.leader === entry)));
    const seat = { role, leader };
    selected.push(seat);
    return seat;
  });
}

function rerollChoices(index, useIx) {
  return leaderPool(useIx).filter(entry =>
    (index === 0 || entry.rival) && !seats.some(seat => seat.leader === entry));
}

function leaderCardPath(name) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `assets/leaders/${slug}.webp`;
}

function renderLineup() {
  lineup.innerHTML = seats.map(({role, leader}, index) => `
    <article class="seat">
      <p class="role">${role}</p>
      <h3>${leader.name}</h3>
      <p class="muted">${leader.box}</p>
      <img class="leader-art" src="${leaderCardPath(leader.name)}" alt="Leader card for ${leader.name}" width="1100" height="768">
      <button type="button" data-seat="${index}" aria-label="Reroll leader for ${role}">Reroll leader</button>
    </article>`).join('');
}

const setupDiagrams = {
  base: {
    label: 'Base game',
    source: 'https://content.cmpl.org/bg/DuneImperium.pdf#page=4',
    images: [
      ['base-left', 658, 855, 'Left side of the board with faction tracks, decks, and the Imperium Row'],
      ['base-right', 382, 855, 'Right side of the board with the score track and Reserve cards'],
    ],
  },
  ix: {
    label: 'Rise of Ix',
    source: 'https://dwd-web.s3.us-west-2.amazonaws.com/pdfs/DUNE_IMPERIUM_RISE_OF_IX_Rulebook_22-2-11.pdf#page=3',
    images: [['rise-of-ix', 413, 335, 'Game board with the CHOAM overlay and the adjacent Ix board']],
  },
  imm: {
    label: 'Immortality',
    source: 'https://d19y2ttatozxjp.cloudfront.net/pdfs/DUNE_IMPERIUM_IMMORTALITY_Rulebook.pdf#page=5',
    images: [['immortality', 625, 550, 'Bene Tleilax board, Tleilaxu Row, and Research Station overlay']],
  },
};

const phoneSetup = window.matchMedia('(max-width: 780px)');
let setupInstructions = [];
let currentSetupStep = 1;

function renderSetupGuide(steps, notes) {
  setupInstructions = steps;
  const paths = Object.keys(setupDiagrams).filter(id =>
    steps.some(step => Array.isArray(step) && step[1] === id));
  byId('setup-steps').innerHTML = `
    <div class="setup-guide">
      <section class="setup-board" aria-label="Board view">
        <label class="strong" for="setup-diagram">Board view</label>
        <select id="setup-diagram">${paths.map(id => `
          <option value="${id}">${setupDiagrams[id].label}</option>`).join('')}</select>
        ${paths.map(id => {
          const {label, source, images} = setupDiagrams[id];
          return `<figure data-diagram="${id}"${id === 'base' ? '' : ' hidden'}>
            <div class="setup-map"${images.length === 1 ? ' data-single' : ''}>
              ${images.map(([file, width, height, alt]) => `
                <img src="assets/setup/${file}.jpg" width="${width}" height="${height}"
                  style="flex: ${width} 1 0" alt="${alt}">`).join('')}
              ${steps.map((step, index) => {
                if (!Array.isArray(step) || step[1] !== id) return '';
                const [, , x, y, location] = step;
                return `<button type="button" class="map-pin" data-jump="${index + 1}"
                  style="left:${x}%;top:${y}%" data-location="${location}" aria-label="Step ${index + 1}, ${location}"
                  aria-pressed="false">${index + 1}</button>`;
              }).join('')}
            </div>
            <figcaption><a href="${source}">${label} rulebook diagram</a></figcaption>
          </figure>`;
        }).join('')}
        <div class="map-location" role="status">
          <span class="map-location-number" hidden></span>
          <span class="map-location-text">Select a marker or a linked setup step.</span>
        </div>
        <p class="muted">Follow the solo quantities in the setup steps.</p>
        <div class="setup-walkthrough">
          <div class="walkthrough-instruction" role="status" aria-atomic="true">
            <p id="walkthrough-count"></p>
            <p id="walkthrough-text"></p>
          </div>
          <div class="walkthrough-controls" role="group" aria-label="Setup step navigation">
            <button type="button" data-step-offset="-1">Previous</button>
            <button type="button" data-step-offset="1">Next</button>
          </div>
        </div>
      </section>
      <ol class="setup-list" role="list">${steps.map((step, index) => {
        const number = index + 1;
        const [instruction, diagram] = Array.isArray(step) ? step : [step];
        return diagram
          ? `<li class="setup-linked">
              <button type="button" class="setup-step" id="setup-step-${number}" data-step="${number}"
                data-view="${diagram}" aria-pressed="false">
                <span class="step-number">${number}</span><span>${instruction}</span>
              </button>
            </li>`
          : `<li><span class="step-number" aria-hidden="true">${number}</span><span>${instruction}</span></li>`;
      }).join('')}</ol>
    </div>
    <h3>During play</h3>
    <ul>${notes.map(note => `<li>${note}</li>`).join('')}</ul>`;
  selectSetupStep(1, phoneSetup.matches);
}

function selectSetupStep(number, highlight = true) {
  if (number < 1 || number > setupInstructions.length) return;
  currentSetupStep = number;
  const step = setupInstructions[number - 1];
  const [instruction, diagram] = Array.isArray(step) ? step : [step];
  const guide = byId('setup-steps');
  byId('walkthrough-count').textContent = `Step ${number} of ${setupInstructions.length}`;
  byId('walkthrough-text').textContent = instruction;
  guide.querySelector('[data-step-offset="-1"]').setAttribute('aria-disabled', String(number === 1));
  guide.querySelector('[data-step-offset="1"]').setAttribute('aria-disabled', String(number === setupInstructions.length));
  if (highlight) showSetupDiagram(diagram ?? byId('setup-diagram').value, String(number));
}

function showSetupDiagram(diagram, number) {
  const guide = byId('setup-steps');
  byId('setup-diagram').value = diagram;
  for (const figure of guide.querySelectorAll('[data-diagram]')) {
    figure.hidden = figure.dataset.diagram !== diagram;
  }
  for (const button of guide.querySelectorAll('[data-step], [data-jump]')) {
    button.setAttribute('aria-pressed', String((button.dataset.step ?? button.dataset.jump) === number));
  }
  const pin = guide.querySelector('.map-pin[aria-pressed="true"]');
  const badge = guide.querySelector('.map-location-number');
  badge.hidden = !pin;
  badge.textContent = number ?? '';
  guide.querySelector('.map-location-text').textContent =
    pin?.dataset.location ?? 'Select a marker or a linked setup step.';
}

byId('setup-steps').addEventListener('change', event => {
  if (event.target.id !== 'setup-diagram') return;
  const diagram = event.target.value;
  if (phoneSetup.matches) {
    const firstStep = setupInstructions.findIndex(step => Array.isArray(step) && step[1] === diagram);
    selectSetupStep(firstStep + 1);
  } else {
    showSetupDiagram(diagram);
  }
});

byId('setup-steps').addEventListener('click', event => {
  const navigation = event.target.closest('[data-step-offset]');
  if (navigation) {
    if (navigation.getAttribute('aria-disabled') === 'true') return;
    selectSetupStep(currentSetupStep + Number(navigation.dataset.stepOffset));
    navigation.scrollIntoView({block: 'nearest'});
    return;
  }
  const pin = event.target.closest('[data-jump]');
  const step = event.target.closest('[data-step]') ?? (pin && byId(`setup-step-${pin.dataset.jump}`));
  if (!step) return;
  selectSetupStep(Number(step.dataset.step));
  if (pin && !phoneSetup.matches) step.focus();
});

phoneSetup.addEventListener('change', event => {
  if (event.matches) selectSetupStep(currentSetupStep);
});

function renderRules({level, useIx, useImmortality, churn, brutal, eleven, epic}) {
  byId('epic').disabled = !useIx;
  const threshold = epic ? 12 : eleven ? 11 : 10;
  document.querySelector('thead').innerHTML = '<tr><th scope="col">Setup rule</th>' +
    levels.map((name, index) => `<th scope="col"${index === level ? ' class="active" aria-current="true"' : ''}>${name}</th>`).join('') + '</tr>';
  document.querySelector('tbody').innerHTML = rules.map(([label, ...values]) =>
    `<tr><th scope="row">${label}</th>${values.map((value, index) => {
      const epicValue = {'Starting troops per Rival': '5', 'Starting Intrigue per Rival': '1'}[label];
      return `<td${index === level ? ' class="active"' : ''}>${epic && epicValue ? epicValue : value}</td>`;
    }).join('')}</tr>`).join('');
  byId('summary').innerHTML = `<div class="difficulty-selected">${difficulty.selectedOptions[0].textContent}</div>
    <dl class="difficulty-stats">
      <div><dt>Rival Swordmasters</dt><dd>Round ${rules[3][level + 1]}</dd></div>
      <div><dt>Endgame threshold</dt><dd>${threshold} VP</dd></div>
    </dl>`;

  const cardsAbove = rules[3][level + 1];
  const steps = [
    ['Place all three score markers at 0 VP.', 'base', 85, 95, 'Score track'],
    [epic ? 'Give each Rival five troops in their garrison.' :
      level ? 'Give each Rival three troops in their garrison.' : 'Leave both Rival garrisons empty.',
      'base', 73, 72, 'Rival garrisons'],
    ['Place one cube per seat at the bottom of each faction track. Give each seat two Agents and 1 water.', 'base', 25, 58, 'Faction tracks'],
    [`Place ${epic ? 'five' : 'three'} troops in the Human Player’s garrison.`, 'base', 58, 82, 'Human Player garrison'],
    level ? ['Place a 5 Solari token on the Mentat space.', 'base', 47, 29, 'Mentat space'] : 'Give the Human Player one extra Solari and one extra spice.',
    'Give the First Player marker to Rival 1, seated to your left.',
  ];
  if (useIx) steps.push(
    ['Place the CHOAM overlay over the original Landsraad and CHOAM, and put the Ix board next to the game board. Put each seat’s freighter at the start of the Shipping track and two dreadnoughts in their supply.', 'ix', 51, 21, 'CHOAM overlay and Shipping track'],
    ['Shuffle the Tech tiles into three stacks of six and reveal the top tile of each. If none shows a House Hagal icon, trash the top tile from the largest stack and reveal the next one. Repeat as needed, breaking ties using the topmost stack.', 'ix', 85, 25, 'Ix board and Tech tiles'],
  );
  if (useImmortality) steps.push(
    ['Put the Bene Tleilax board above the Imperium Row with 2 spice on the fourth Tleilaxu space. Place all three Tleilaxu tokens and the Human Player’s research token on their starting spaces.', 'imm', 71, 23, 'Bene Tleilax board'],
    ['Set out Reclaimed Forces and deal two face-up Tleilaxu cards. Give the Human Player a Family Atomics token.', 'imm', 27, 28, 'Tleilaxu Row'],
    ['Cover the original Research Station space with the Immortality overlay.', 'imm', 51, 91, 'Research Station overlay'],
    'Replace both copies of Dune, the Desert Planet in the Human Player’s starting deck with Experimentation.',
  );
  if (!epic) steps.push('Shuffle the Human Player’s 10-card starting deck.');
  steps.push(
    [deckMode.value === 'standard'
      ? 'Shuffle all Imperium cards from your selected boxes. Deal five Imperium cards face up and set out the three Reserve piles.'
      : 'Use the cards listed under “Cards to use for this deck” and shuffle them together. Deal five Imperium cards face up and set out the three Reserve piles.', 'base', 36, 8, 'Imperium Row'],
    ['Shuffle the Intrigue cards from your selected boxes together.', 'base', 13, 31, 'Intrigue deck'],
  );
  if (epic) steps.push('Deal one Intrigue card to the Human Player and one to each Rival.');
  else if (level) steps.push('Deal one Intrigue card to each Rival.');
  steps.push(
    [epic
      ? 'Build the Epic Conflict deck with five randomly selected Conflict II cards on top of five Conflict III cards in random order. Leave out Conflict I.'
      : `Build the Conflict deck with one Conflict I above five Conflict II above four Conflict III. Draw randomly from each tier${useIx ? ', including the Rise of Ix Conflict cards in their respective pools' : ''}.`, 'base', 43, 81, 'Conflict deck'],
    `Insert both Rival Swordmasters immediately below card ${cardsAbove} from the top of the Conflict deck.`,
    'Remove the four base House Hagal cards marked 2P (three Arrakeen cards and the 2P Reshuffle card).',
  );
  if (useIx) steps.push('Remove the two Hall of Oratory and two Rally Troops cards from House Hagal. Add the seven Rise of Ix cards eligible for solo play, leaving out the two 2P Dreadnought cards.');
  if (useImmortality) steps.push('Replace the three base Carthag cards in House Hagal with the three Immortality Carthag cards and add its Research Station card.');
  steps.push('Shuffle the assembled House Hagal deck and place it between the Rivals.');
  if (epic) steps.push(useImmortality
    ? 'Shuffle the Human Player’s 10-card Immortality starting deck. Put Control the Spice in the Human Player’s discard pile.'
    : 'Replace one copy of Dune, the Desert Planet in the Human Player’s starting deck with Control the Spice. Then shuffle the 10-card deck.');

  const notes = [
    `Both Rivals receive their third Agent as soon as you reveal Conflict card ${cardsAbove}. Rivals share the House Hagal deck and use only their leader’s Signet Ring ability.`,
  ];
  if (level >= 2) notes.push('With Expert Troop Deployment, a Rival holds back in Conflict I and II while already ahead by two or more troops. In Conflict III it deploys as usual.');
  if (level === 3) notes.push('The Human Player cannot gain a Swordmaster.');
  if (churn) notes.push('Imperium Row Churn: after your Reveal turn, roll two dice. Trash the cards at the rolled positions counting from the left. Ignore sixes and trash just one card for doubles. Refill the row afterward.');
  if (brutal) notes.push('Brutal Escalation: for each Rival in a Conflict III combat, add the swords from two House Hagal cards to its strength.');
  if (eleven) notes.push('Go to 11: use 11 VP as the endgame trigger for every seat. The game can also end when the Conflict deck runs out.');
  if (epic) notes.push('Epic Game Mode Solo uses 12 VP as the endgame trigger for every seat. The game can also end when the Conflict deck runs out.');
  renderSetupGuide(steps, notes);
}

form.addEventListener('change', event => {
  if (!byId('ix').checked || (event.target === byId('eleven') && byId('eleven').checked)) {
    byId('epic').checked = false;
  }
  if (event.target === byId('epic') && byId('epic').checked) byId('eleven').checked = false;
  const config = settings();
  if ([deckMode, byId('ix'), byId('imm')].includes(event.target)) renderDeck(config);
  if (!config.useIx && seats.some(seat => seat.leader.box === 'Rise of Ix')) {
    result.hidden = true;
    seats = [];
    status.textContent = 'Generate a new matchup for the updated expansions.';
  }
  renderRules(config);
});

redrawDeck.addEventListener('click', () => {
  renderDeck(settings());
});

form.addEventListener('submit', event => {
  event.preventDefault();
  seats = generate(settings().useIx);
  renderLineup();
  result.hidden = false;
  byId('matchup').focus();
  status.textContent = 'New matchup generated.';
});

lineup.addEventListener('click', event => {
  const button = event.target.closest('button[data-seat]');
  if (!button) return;
  const index = Number(button.dataset.seat);
  const leader = pick(rerollChoices(index, settings().useIx));
  seats[index].leader = leader;
  renderLineup();
  lineup.querySelector(`[data-seat="${index}"]`).focus();
  status.textContent = `${seats[index].role}: ${leader.name}.`;
});

renderDeck(settings());
renderRules(settings());
