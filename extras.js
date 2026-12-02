// Zusatzfunktionen: Statistik, Überstunden-Erklärung, Export (Excel/CSV/Kalender), Urlaubsplaner, Schulferien,
// Arbeitspläne, Runden, Farben, Einführung, Tipps und Tutorial. Nutzt die Helfer aus app.js.

// ---------- farben & hintergrund ----------
const COLOR_DEF = { accent: '#3b8dff', minus: '#e8667e', near: '#f0a03c', ok: '#8cc63f', over: '#3b8dff' };
const COLOR_LABEL = { accent: 'Akzentfarbe', minus: 'Minus (unter 80 %)', near: 'Fast erreicht (80–99 %)', ok: 'Ziel erreicht', over: 'Überstunden (ab 110 %)' };
const BGS = {
  kaffee: ['Kaffee', '#140d09', 'radial-gradient(90% 45% at 65% 5%,#6b3d1c 0,rgba(107,61,28,0) 70%),radial-gradient(70% 40% at 5% 45%,#3d2615 0,rgba(61,38,21,0) 70%),radial-gradient(80% 45% at 95% 78%,#40230f 0,rgba(64,35,15,0) 70%)'],
  nacht: ['Nacht', '#070b16', 'radial-gradient(90% 45% at 65% 5%,#1d3a6b 0,rgba(29,58,107,0) 70%),radial-gradient(70% 40% at 5% 45%,#15233d 0,rgba(21,35,61,0) 70%),radial-gradient(80% 45% at 95% 78%,#1a1f4a 0,rgba(26,31,74,0) 70%)'],
  wald: ['Wald', '#07110b', 'radial-gradient(90% 45% at 65% 5%,#1f5132 0,rgba(31,81,50,0) 70%),radial-gradient(70% 40% at 5% 45%,#163322 0,rgba(22,51,34,0) 70%),radial-gradient(80% 45% at 95% 78%,#28401a 0,rgba(40,64,26,0) 70%)'],
  beere: ['Beere', '#120814', 'radial-gradient(90% 45% at 65% 5%,#5a1f5e 0,rgba(90,31,94,0) 70%),radial-gradient(70% 40% at 5% 45%,#36183d 0,rgba(54,24,61,0) 70%),radial-gradient(80% 45% at 95% 78%,#4a1530 0,rgba(74,21,48,0) 70%)'],
  meer: ['Meer', '#051214', 'radial-gradient(90% 45% at 65% 5%,#0f5257 0,rgba(15,82,87,0) 70%),radial-gradient(70% 40% at 5% 45%,#0d3338 0,rgba(13,51,56,0) 70%),radial-gradient(80% 45% at 95% 78%,#123c52 0,rgba(18,60,82,0) 70%)'],
  stein: ['Stein', '#0e0f10', 'radial-gradient(90% 45% at 65% 5%,#3a3d42 0,rgba(58,61,66,0) 70%),radial-gradient(70% 40% at 5% 45%,#24272b 0,rgba(36,39,43,0) 70%)'],
  schwarz: ['Schwarz', '#000000', 'none'],
  dunkel: ['Dark', '#1c1c1e', 'radial-gradient(90% 45% at 65% 5%,#2c2c30 0,rgba(44,44,48,0) 70%)'],
  hell: ['Light', '#f2f2f7', 'radial-gradient(90% 45% at 65% 5%,#ffffff 0,rgba(255,255,255,0) 70%),radial-gradient(80% 45% at 5% 70%,#e6e9f2 0,rgba(230,233,242,0) 70%)', 'light'],
};
function myTheme() { return (viewing && !asSelf() ? own.priv?.settings?.theme : data.settings.theme) || {}; }
function applyTheme() {
  const t = myTheme(), r = document.documentElement.style, bg = BGS[t.bg] || BGS.kaffee;
  for (const k in COLOR_DEF) r.setProperty('--' + k, t[k] || COLOR_DEF[k]);
  r.setProperty('--bg', bg[1]);
  r.setProperty('--bgimg', bg[2]);
  document.documentElement.classList.toggle('light', bg[3] === 'light');   // Light-Modus: helle Flächen, dunkle Schrift
  $('meta[name=theme-color]').content = bg[1];
  if (!window.ADMIN_APP) try { localStorage.setItem('dl-bg', JSON.stringify(bg.slice(1))); } catch {}   // fürs Startbild beim nächsten Öffnen (index.html)
}
const progColor = p => p >= 110 ? 'var(--over)' : p >= 100 ? 'var(--ok)' : p >= 80 ? 'var(--near)' : 'var(--minus)';

function openTheme() {
  const t = data.settings.theme || {};
  sheet(`<div class="sheet-head"><h2>Farben</h2><button class="pill sm" onclick="backToTopic()">Fertig</button></div>
  <div class="label">Hintergrund</div>
  ${swatchesHtml(t.bg)}
  <div class="label">Farben</div>
  <div class="scale"><div style="background:linear-gradient(90deg,var(--minus) 0 60%,var(--near) 66% 84%,var(--ok) 88% 92%,var(--over) 96%)"></div><span>0 %</span><span>80 %</span><span>100 %</span><span>110 %</span></div>
  <div class="group">${Object.entries(COLOR_LABEL).map(([k, l]) => `<label class="row"><span>${l}</span><input type="color" value="${esc(t[k] || COLOR_DEF[k])}" oninput="setTheme('${k}', this.value)"></label>`).join('')}</div>
  <button class="pill wide" onclick="setTheme(); openTheme()">Standard wiederherstellen</button>`);
}
function swatchesHtml(cur, fn = 'setTheme') {
  return `<div class="swatches">${Object.entries(BGS).map(([k, b]) => `<button class="swatch ${(cur || 'kaffee') === k ? 'on' : ''} ${b[3] === 'light' ? 'lightsw' : ''}" data-bg="${k}" onclick="${fn}('bg', '${k}')" style="background:${b[2] === 'none' ? '' : b[2] + ','}${b[1]}"><span>${b[0]}</span></button>`).join('')}</div>`;
}
function setTheme(k, v) {
  if (supportReadOnly()) return;
  data.settings.theme = k ? { ...data.settings.theme, [k]: v } : {};
  applyTheme();
  if (k === 'bg') { document.querySelectorAll('.swatch').forEach(b => b.classList.toggle('on', b.dataset.bg === v)); }
  clearTimeout(setTheme.t); setTheme.t = setTimeout(save, 400);
}

// ---------- tipps ----------
const TIPS = [
  ['Tag nachtragen', 'Im Kalender auf einen Tag tippen, dann kannst du Zeiten ergänzen oder korrigieren.'],
  ['Überstunden verstehen', 'Tippe in der Übersicht auf dein Überstundenkonto. Du siehst Tag für Tag, wie es zustande kommt.'],
  ['Brückentage finden', 'Unter Abwesenheiten → Urlaubsplaner findest du die besten Brückentage für deinen Resturlaub.'],
  ['Export für den Geschäftsführer', 'Unter Statistik → Exportieren bekommst du Excel, CSV oder eine Kalenderdatei.'],
  ['Farben anpassen', 'Unter Setup → Darstellung wählst du Hintergrund und Farben für Minus, Ziel und Überstunden.'],
  ['Wie funktioniert was?', 'Unter Setup → Hilfe erklärt dir die App Schritt für Schritt alle Funktionen.'],
];
let tipIdx = Math.floor(Date.now() / 86400000) % TIPS.length;
function tipHtml() {
  if ((viewing && !asSelf()) || data.settings.tips === false) return '';
  const [t, x] = TIPS[tipIdx % TIPS.length];
  return `<div class="tip"><div><b>💡 ${t}</b><div class="muted small">${x}</div></div>
    <div class="tipbtns"><button class="small" onclick="tipIdx++; render()">Nächster Tipp</button><button class="small muted" onclick="setS('tips', false); render()">Tipps ausblenden</button></div></div>`;
}

// ---------- einführung (erster Start) ----------
// Schritt 0: Rolle wählen (Geschäftsführer legt Firma an, Mitarbeiter tritt mit Code bei), dann Bundesland,
// Sollzeit, Überstundenkonto, fertig. Wer per Einladungslink schon beigetreten ist, überspringt Schritt 0.
let onboardStep = 0, onboardRole = '';
function maybeOnboard() {
  if (ADMIN_APP || viewing || !me || data.settings.onboarded !== false || !$('#sheet').hidden) return;
  if (!data.settings.theme?.bg) return onboardLook();   // ganz am Anfang: Aussehen wählen
  onboard(onboardStep);
}
// Aussehen wählen: kleines Fenster unten, darüber sieht man die App sofort im gewählten Hintergrund
function onboardLook() {
  if (tab !== 'start') { tab = 'start'; render(); }
  const cur = data.settings.theme?.bg || 'kaffee';
  sheet(`<h2>Wie soll deine App aussehen?</h2>
    <p class="muted small" style="margin:-4px 0 12px">Tippe auf einen Hintergrund, oben siehst du sofort, wie es wirkt.</p>
    ${swatchesHtml(cur, 'lookPick')}
    <button class="big" onclick="lookPick('bg', document.querySelector('.swatch.on')?.dataset.bg || 'kaffee', true)">Weiter</button>
    <p class="hint center">Später änderbar unter Setup → Darstellung.</p>`);
  $('#sheet').classList.add('preview');
}
function lookPick(k, v, done) {
  data.settings.theme = { ...data.settings.theme, bg: v };
  applyTheme();
  document.querySelectorAll('.swatch').forEach(b => b.classList.toggle('on', b.dataset.bg === v));
  if (done) { save(); $('#sheet').classList.remove('preview'); onboard(onboardStep); }
}
function onboard(step) {
  if (step === 0 && cid) step = 1;
  onboardStep = step;
  const st = data.settings, steps = 5, dots = `<div class="dots">${Array.from({ length: steps }, (_, i) => `<span class="${i === step ? 'on' : ''}"></span>`).join('')}</div>`;
  const next = (label = 'Weiter') => `<button class="big" onclick="onboardNext()">${label}</button>`;
  const pages = [
    () => onboardRole === 'boss' ? `<h2>Deine Firma</h2>
      <div class="group"><label class="row"><span>Name der Firma</span><input id="cname" placeholder="z. B. Muster GmbH"></label></div>
      <p class="hint">Danach bekommst du einen Einladungscode. Deine Mitarbeiter geben ihn in ihrer App ein, du gibst sie frei und siehst im Tab Team ihre Zeiten.</p>
      <button class="big" onclick="onboardCompany()">Firma anlegen</button>
      <button class="pill wide" onclick="onboardRole = ''; onboard(0)">‹ Zurück</button>`
    : onboardRole === 'emp' ? `<h2>Firma beitreten</h2>
      <div class="group">
        <label class="row"><span>Einladungscode</span><input id="jcode" class="short" autocapitalize="characters" placeholder="ABC123" style="text-transform:uppercase"></label>
        <label class="row"><span>Dein Name</span><input id="jname2" value="${esc(displayName())}"></label>
      </div>
      <p class="hint">Den Code bekommst du von deinem Geschäftsführer. Nach der Freigabe sieht er deine Zeiten und Abwesenheiten, aber nicht dein Gehalt und deine Steuerdaten.</p>
      <button class="big" onclick="onboardJoin()">Beitreten</button>
      <button class="pill wide" onclick="onboard(1)">Ich habe noch keinen Code</button>
      <button class="pill wide" onclick="onboardRole = ''; onboard(0)">‹ Zurück</button>`
    : `<h2>Willkommen 👋</h2>
      <p>Dayliner erfasst Arbeitszeiten und rechnet das Überstundenkonto aus. Wer bist du?</p>
      <button class="choice" onclick="onboardRole = 'boss'; onboard(0)"><span class="ci">🏢</span><span><b>Geschäftsführer</b><span class="muted small">Ich lege meine Firma an, lade Mitarbeiter ein und sehe ihre Zeiten.</span></span></button>
      <button class="choice" onclick="onboardRole = 'emp'; onboard(0)"><span class="ci">👤</span><span><b>Mitarbeiter</b><span class="muted small">Ich erfasse meine Zeiten. Den Einladungscode habe ich von meinem Geschäftsführer.</span></span></button>
      <button class="pill wide" onclick="onboardRole = 'solo'; onboard(1)">Ich nutze die App nur für mich</button>
      <p class="hint">Das kannst du später unter Setup → Konto & Firma ändern.</p>`,
    () => `<h2>Wo arbeitest du?</h2>
      <div class="group">
        <label class="row"><span>Bundesland</span><select id="ob-state"><option value="">Nur bundesweite Feiertage</option>${Object.entries(STATES).map(([k, v]) => `<option value="${esc(k)}" ${st.state === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label class="row"><span>Pause pro Tag (Min.)</span><input id="ob-pause" type="number" inputmode="numeric" min="0" value="${esc(st.pause)}"></label>
      </div><p class="hint">Das Bundesland bestimmt die Feiertage und Schulferien. Die Pause wird an jedem Arbeitstag pauschal abgezogen.</p>${next()}`,
    () => `<h2>${onboardRole === 'boss' ? 'Deine eigene Sollzeit' : 'Deine Sollzeit'}</h2>
      <p class="muted">An welchen Tagen arbeitest du und wie lange?</p>
      <div class="group">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label class="row"><span>${WD[i]}</span><input type="number" class="ob-soll" data-i="${i}" inputmode="decimal" step="0.25" min="0" max="24" value="${esc(st.soll[i])}"></label>`).join('')}</div>
      <p class="hint">Stunden pro Tag, 0 = frei. Wechselnde Zeiten (z. B. Teilzeit ab einem Datum) stellst du später unter Setup → Arbeitszeit ein.${onboardRole === 'boss' ? ' Die Sollzeiten deiner Mitarbeiter stellen diese selbst ein, oder du über Setup → Team → Mitarbeiter → Setup.' : ''}</p>${next()}`,
    () => `<h2>Überstundenkonto</h2>
      <div class="group">
        <label class="row"><span>Aufzeichnung seit</span><input id="ob-since" type="date" value="${esc(st.since)}"></label>
        <label class="row"><span>Startsaldo</span><input id="ob-bal" value="${esc(hm(st.startBalance * MIN, true))}" placeholder="00:00"></label>
      </div><p class="hint">Ab diesem Datum zählen die Sollstunden. Hast du schon Überstunden (z. B. aus einer alten App), trag sie als Startsaldo ein, etwa 12:30 oder -3:15.</p>${next()}`,
    () => `<h2>Fertig! 🎉</h2>
      ${isOwner() ? `<p>Deine Firma <b>${esc(company?.name || '')}</b> ist angelegt. Im Tab <b>Team</b> findest du den Einladungscode für deine Mitarbeiter.</p>`
        : membership?.status === 'pending' ? `<p>Deine Anfrage an <b>${esc(membership.companyName)}</b> ist raus. Sobald dein Geschäftsführer dich freigibt, sieht er deine Zeiten.</p>` : ''}
      <p>Tippe auf <b>Start</b>, wenn du anfängst zu arbeiten.</p>
      <p class="muted">Eine ausführliche Erklärung aller Funktionen findest du jederzeit unter <b>Setup → Hilfe</b>.</p>${next('Auf geht\'s')}`,
  ];
  sheet(`${dots}${pages[step]()}`);
}
async function onboardCompany() {
  if (!$('#cname').value.trim()) return alert('Bitte den Namen der Firma eintragen.');
  if (await createCompany()) onboard(1);
}
async function onboardJoin() {
  if (await joinCompany()) onboard(1);
}
function onboardNext() {
  const st = data.settings, s = onboardStep;
  if (s === 1) { st.state = $('#ob-state').value; st.pause = Math.max(0, +$('#ob-pause').value || 0); }
  if (s === 2) document.querySelectorAll('.ob-soll').forEach(el => { st.soll[+el.dataset.i] = Math.min(24, Math.max(0, num(el.value))); });
  if (s === 3) {
    if ($('#ob-since').value) st.since = $('#ob-since').value;
    const b = parseHm($('#ob-bal').value);
    if (b == null) return alert('Startsaldo bitte im Format 12:30 oder -3:15 eingeben.');
    st.startBalance = b;
  }
  if (s >= 4) { onboardDone(); closeSheet(); if (isOwner()) { go('setup'); openTopic('team'); } else go('start'); return; }
  save(); onboard(s + 1);
}
function onboardDone() { data.settings.onboarded = true; save(); }
function parseHm(v) {
  const r = String(v).trim().replace('−', '-').match(/^([+-]?)(\d+)(?:[:,.](\d{1,2}))?$/);
  if (!String(v).trim()) return 0;
  return r ? (r[1] === '-' ? -1 : 1) * (+r[2] * 60 + +(r[3] || 0)) : null;
}

// ---------- tutorial ----------
const TUTORIAL = [
  ['▶︎', 'Stempeln', 'Auf <b>Start</b> tippst du, wenn du anfängst, auf <b>Stop</b>, wenn du gehst. Machst du mittendrin länger Schluss, stempelst du einfach erneut: Ein Tag darf mehrere Zeitblöcke haben. Die große Uhr zeigt, wie lange du heute schon da bist.'],
  ['📊', 'Die Heute-Karte', 'Die <b>Prozentzahl</b> zeigt, wie viel deiner Sollzeit von heute geschafft ist. Der Balken färbt sich von Rot über Orange zu Grün, ab 110 % in der Überstundenfarbe. <b>Fertig um</b> sagt dir, wann du dein Soll inklusive Pause erreichst. <b>Differenz</b> ist Ist minus Soll von heute.'],
  ['☕️', 'Pause', 'Die Pause wird an jedem Tag mit Arbeitszeit <b>pauschal</b> abgezogen (Setup → Arbeitszeit). Du musst sie also nicht ausstempeln. Arbeitest du kürzer als die Pause, wird nur so viel abgezogen, wie du da warst.'],
  ['🎯', 'Sollzeit & Arbeitspläne', 'Unter Setup → Arbeitszeit legst du fest, wie viele Stunden du an jedem Wochentag arbeiten sollst. Ändert sich das (z. B. Teilzeit ab März), legst du unter <b>Arbeitspläne</b> eine neue Sollzeit ab einem Datum an. Gesetzliche <b>Feiertage</b> deines Bundeslands haben automatisch kein Soll.'],
  ['⚖️', 'Überstundenkonto', 'Jeden Tag wird <b>Netto minus Soll</b> gerechnet und aufaddiert, ab dem Datum „Aufzeichnung seit“. Dazu kommt dein <b>Startsaldo</b> und eventuelle <b>Korrekturen</b>. Tippe in der Übersicht auf das Konto, um die Rechnung Tag für Tag zu sehen. Mit „Auszahlen ab“ wird alles über einer Grenze am Monatsende ausgezahlt.'],
  ['📅', 'Kalender', 'Im Tab <b>Kalender</b> wechselst du oben zwischen <b>Tag</b>, <b>Woche</b> und <b>Monat</b>. Mit ‹ › blätterst du, „Heute“ springt zurück. Die Punkte zeigen den Status: <span class="green">grün</span> = Soll erreicht, <span class="red">rot</span> = zu wenig, <span style="color:var(--accent)">blau</span> = frei/abwesend. <b>Tippe auf einen Tag</b>, dann öffnet sich die Tagesansicht. Dort trägst du Zeiten nach, änderst sie oder trägst eine Abwesenheit ein. Im Monat findest du auch den PDF-Export.'],
  ['🏖', 'Abwesenheiten', 'Urlaub, Krank, Kind krank, unbezahlter Urlaub, Feiertag oder Stundenreduzierung trägst du unter <b>Abwesenheiten</b> ein. Diese Tage haben kein Soll (bei Reduzierung weniger). Der <b>Urlaubsplaner</b> sucht dir die besten Brückentage, und die <b>Schulferien</b> deines Bundeslands übernimmst du mit einem Tipp.'],
  ['⏱', 'Runden', 'Rundet dein Arbeitgeber Zeiten, stellst du das unter Setup → Arbeitszeit ein: auf 5, 10, 15 oder 30 Minuten, kaufmännisch, zugunsten Mitarbeiter (Start ab-, Ende aufrunden) oder zugunsten Arbeitgeber (umgekehrt). Gerundet wird nur in der Rechnung, die echten Stempelzeiten bleiben erhalten.'],
  ['📈', 'Statistik & Export', 'Der Tab <b>Statistik</b> zeigt Stunden, Überstunden, Urlaub und Krankheit für dieses Jahr. Über <b>Zeitraum</b> wählst du einen Monat, das Vorjahr oder beliebige Daten. Über <b>Exportieren</b> bekommst du Excel, CSV (Felder frei wählbar) oder eine Kalenderdatei für Apple- oder Google-Kalender.'],
  ['💶', 'Verdienst', 'Trag unter Setup → Verdienst & Steuern deine Jobs, Steuerklasse und Krankenkasse ein. Der Tab <b>Verdienst</b> rechnet dann Brutto, Abzüge und Netto pro Monat aus, inklusive ausgezahlter Überstunden. Diese Daten sieht nur du.'],
  ['👥', 'Firma & Team', 'Ein Geschäftsführer legt unter Setup eine <b>Firma</b> an und teilt den Einladungscode. Mitarbeiter treten bei, der Geschäftsführer gibt sie frei. Unter <b>Setup → Team</b> sieht der Geschäftsführer, wer gerade eingestempelt ist, Wochenstunden und Überstundenkonten, und kann Zeiten korrigieren oder alle Mitarbeiter als Excel exportieren.'],
];
const GLOSSARY = [
  ['Brutto', 'Die ganze Zeit zwischen Ein- und Ausstempeln, inklusive Pause.'],
  ['Pause', 'Pauschal abgezogene Zeit pro Arbeitstag (Setup).'],
  ['Netto', 'Brutto minus Pause, also deine angerechnete Arbeitszeit.'],
  ['Soll', 'Wie lange du an diesem Tag arbeiten solltest. 0 an Feiertagen, im Urlaub und vor deinem Startdatum.'],
  ['Differenz', 'Netto minus Soll. Plus = länger gearbeitet, Minus = kürzer.'],
  ['Überstundenkonto', 'Alle Differenzen seit dem Startdatum zusammengezählt, plus Startsaldo und Korrekturen, minus Auszahlungen.'],
  ['Überstunden gestern / aktuell', '„Gestern“ ist der Stand bis gestern. „Aktuell“ rechnet heute schon mit dem vollen Soll ein.'],
  ['Startsaldo', 'Dein Überstundenstand zu Beginn der Aufzeichnung, z. B. aus einer alten App.'],
  ['Korrektur', 'Eine manuelle Buchung aufs Konto, z. B. abgefeierte oder vom Geschäftsführer gutgeschriebene Stunden.'],
  ['Auszahlen ab', 'Grenze für das Konto. Was am Monatsende darüber liegt, wird ausgezahlt und im Verdienst berechnet.'],
  ['Arbeitsplan', 'Eine eigene Sollzeit pro Wochentag ab einem Datum, z. B. bei Teilzeit.'],
  ['Runden', 'Start und Ende werden für die Rechnung auf volle 5/10/15/30 Minuten gerundet.'],
  ['Arbeitstag', 'Ein Tag mit Sollzeit laut Plan, der kein Feiertag ist. Urlaubs- und Krankheitstage zählen nur an Arbeitstagen.'],
];
let tutPage = 0;
function openTutorial(p = 0) {
  tutPage = Math.max(0, Math.min(TUTORIAL.length - 1, p));
  const [icon, title, text] = TUTORIAL[tutPage];
  sheet(`<div class="sheet-head"><span class="muted small">${tutPage + 1} / ${TUTORIAL.length}</span><button class="pill sm" onclick="backToTopic()">Schließen</button></div>
  <div class="tut-icon">${icon}</div><h2 class="center">${title}</h2><p class="tut-text">${text}</p>
  <div class="dots">${TUTORIAL.map((_, i) => `<span class="${i === tutPage ? 'on' : ''}" onclick="openTutorial(${i})"></span>`).join('')}</div>
  <div class="two"><button class="pill" onclick="openTutorial(${tutPage - 1})" ${tutPage ? '' : 'disabled style="opacity:.4"'}>‹ Zurück</button>
  ${tutPage < TUTORIAL.length - 1 ? `<button class="pill" onclick="openTutorial(${tutPage + 1})">Weiter ›</button>` : '<button class="pill green" onclick="openGlossary()">Begriffe ›</button>'}</div>`);
}
function openGlossary() {
  sheet(`<div class="sheet-head"><h2>Begriffe</h2><button class="pill sm" onclick="backToTopic()">Fertig</button></div>
  <div class="group">${GLOSSARY.map(([t, x]) => `<div class="row"><span><b>${t}</b><div class="muted small">${x}</div></span></div>`).join('')}</div>`);
}

// ---------- arbeitspläne & runden ----------
function planText(p) {
  return `ab ${dmy(p.from)}${p.to ? ' bis ' + dmy(p.to) : ''} · ${p.soll.reduce((a, b) => a + (+b || 0), 0).toLocaleString('de-DE')} Std./Woche`;
}
function planForm(i) {
  const p = i == null ? { name: '', from: today(), to: '', soll: data.settings.soll.slice() } : data.settings.plans[i];
  sheet(`<div class="sheet-head"><button class="pill sm red" onclick="backToTopic()">Abbrechen</button><button class="pill sm green" onclick="savePlan(${i ?? -1})">Speichern</button></div>
  <h2>${i == null ? 'Arbeitsplan anlegen' : 'Arbeitsplan bearbeiten'}</h2>
  <div class="group">
    <label class="row"><span>Name</span><input id="pname" value="${esc(p.name)}" placeholder="z. B. Teilzeit"></label>
    <label class="row"><span>Gilt ab</span><input id="pfrom" type="date" value="${esc(p.from)}"></label>
    <label class="row"><span>Gilt bis</span><input id="pto" type="date" value="${esc(p.to || '')}"></label>
  </div><p class="hint">„Gilt bis“ leer lassen = unbegrenzt. Überschneiden sich Pläne, gilt der mit dem späteren Startdatum.</p>
  <div class="label">Sollstunden pro Tag</div>
  <div class="group">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label class="row"><span>${WD[d]}</span><input type="number" class="psoll" data-i="${d}" inputmode="decimal" step="0.25" min="0" max="24" value="${esc(p.soll[d])}"></label>`).join('')}</div>
  ${i == null ? '' : `<button class="pill wide red" onclick="delPlan(${i})">Arbeitsplan löschen</button>`}`);
}
function savePlan(i) {
  const soll = [0, 0, 0, 0, 0, 0, 0];
  document.querySelectorAll('.psoll').forEach(el => { soll[+el.dataset.i] = Math.min(24, Math.max(0, num(el.value))); });
  const p = { name: $('#pname').value.trim(), from: $('#pfrom').value, to: $('#pto').value, soll };
  if (!p.from) return alert('Bitte ein Startdatum wählen.');
  if (p.to && p.to < p.from) return alert('„Gilt bis“ muss nach „Gilt ab“ liegen.');
  if (i < 0) data.settings.plans.push(p); else data.settings.plans[i] = p;
  data.settings.plans.sort((a, b) => a.from.localeCompare(b.from));
  save(); backToTopic();
}
function delPlan(i) { if (confirm('Arbeitsplan löschen?')) { data.settings.plans.splice(i, 1); save(); backToTopic(); } }
function setRound(k, v) { data.settings.round = { ...data.settings.round, [k]: k === 'step' ? +v : v }; save(); openTopic('work'); }

function setupExtrasHtml() {
  const st = data.settings, r = st.round || {};
  return `<div class="label">Arbeitspläne</div>
  ${st.plans.length ? `<div class="group">${st.plans.map((p, i) => `<button class="row" onclick="planForm(${i})"><span>${esc(p.name || 'Arbeitsplan')}<div class="muted small">${planText(p)}</div></span><span class="muted">›</span></button>`).join('')}</div>` : ''}
  <button class="pill wide" onclick="planForm()">+ Arbeitsplan hinzufügen</button>
  <p class="hint">Für andere Sollzeiten ab einem Datum oder in einem Zeitraum, z. B. Teilzeit, Elternzeit oder Saisonarbeit. Ohne Plan gelten die Sollstunden oben.</p>
  <div class="label">Runden</div>
  <div class="group">
    <label class="row"><span>Runden auf</span><select onchange="setRound('step', this.value)">${[[0, 'Nicht runden'], [5, '5 Min.'], [10, '10 Min.'], [15, '15 Min.'], [30, '30 Min.']].map(([v, l]) => `<option value="${esc(v)}" ${+r.step === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    ${+r.step ? `<label class="row"><span>Regel</span><select onchange="setRound('mode', this.value)">${[['nearest', 'Kaufmännisch'], ['employee', 'Zugunsten Mitarbeiter'], ['employer', 'Zugunsten Arbeitgeber']].map(([v, l]) => `<option value="${esc(v)}" ${r.mode === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
  </div>
  <p class="hint">Gerundet wird nur in der Rechnung, deine echten Stempelzeiten bleiben. Zugunsten Mitarbeiter: Start wird ab-, Ende aufgerundet. Zugunsten Arbeitgeber: umgekehrt.</p>`;
}
// ---------- statistik ----------
// Standard ist dieses Jahr; „Zeitraum“ öffnet ein Fenster mit weiteren Zeiträumen und freier Auswahl.
let statRange = { preset: 'year', from: '', to: '' };
const STAT_PRESETS = { month: 'Dieser Monat', lastmonth: 'Letzter Monat', '12m': 'Letzte 12 Monate', last: 'Letztes Jahr' };
function statBounds() {
  const t = today(), y = +t.slice(0, 4), m = +t.slice(5, 7) - 1, p = statRange.preset;
  if (p === 'year') return [y + '-01-01', y + '-12-31'];
  if (p === 'last') return [(y - 1) + '-01-01', (y - 1) + '-12-31'];
  if (p === '12m') return [addDays(t, -364), t];
  if (p === 'month') return monthBounds(y, m);
  if (p === 'lastmonth') { const d = new Date(y, m - 1, 1); return monthBounds(d.getFullYear(), d.getMonth()); }
  return [statRange.from || y + '-01-01', statRange.to || t];
}
function statLabel() {
  if (statRange.preset === 'custom') { const [f, t] = statBounds(); return dmy(f).slice(0, 6) + ' – ' + dmy(t); }
  return STAT_PRESETS[statRange.preset];
}
function setStat(p) { statRange.preset = p; closeSheet(); render(); }
function openRange() {
  const [f, t] = statBounds(), opt = (p, l) => `<button class="row" onclick="setStat('${p}')"><span>${l}</span><span>${statRange.preset === p ? '✓' : ''}</span></button>`;
  sheet(`<div class="sheet-head"><h2>Zeitraum</h2><button class="pill sm" onclick="closeSheet()">Abbrechen</button></div>
  <div class="group" style="margin-top:12px">${opt('year', 'Dieses Jahr')}${Object.entries(STAT_PRESETS).map(([p, l]) => opt(p, l)).join('')}</div>
  <div class="label">Eigener Zeitraum</div>
  <div class="group">
    <label class="row"><span>Von</span><input type="date" id="rfrom" value="${esc(f)}"></label>
    <label class="row"><span>Bis</span><input type="date" id="rto" value="${esc(t)}"></label>
  </div>
  <button class="big" onclick="applyRange()">Übernehmen</button>`);
}
function applyRange() {
  const f = $('#rfrom').value, t = $('#rto').value;
  if (!f || !t || t < f) return alert('Bitte einen gültigen Zeitraum wählen.');
  statRange = { preset: 'custom', from: f, to: t }; closeSheet(); render();
}
function chart(cols, h = 140) {
  const max = Math.max(HOUR, ...cols.map(c => Math.max(c.v, c.soll || 0)));
  return `<div class="chart">${cols.map(c => `<div class="ccol"><span class="cval">${c.v ? (c.v / HOUR).toFixed(c.v / HOUR < 10 ? 1 : 0).replace('.', ',') : ''}</span>
    <div class="ctrack" style="height:${h}px"><div class="cbar" style="height:${c.v / max * 100}%;background:${c.color || 'var(--accent)'}"></div>${c.soll ? `<div class="cmark" style="bottom:${c.soll / max * 100}%"></div>` : ''}</div>
    <span class="clab">${c.label}</span></div>`).join('')}</div>`;
}
// Geschäftsführer: Auswahl „Ich“, „Ganze Firma“ oder ein einzelner Mitarbeiter
let statWho = 'me';
const teamData = {};   // uid -> { d, at } geladene Daten der Mitarbeiter (für Statistik)
async function teamLoad(uids, force) {
  await Promise.all(uids.map(async uid => {
    if (!force && teamData[uid] && Date.now() - teamData[uid].at < 60000) return;
    try { teamData[uid] = { d: (await empLoad(uid)) || normalize({}), at: Date.now() }; }
    catch (e) { teamData[uid] = { err: e.message, at: Date.now() }; }
  }));
}
function setWho(v) { statWho = v; render(); view.scrollTop = 0; }
function renderStats() {
  const boss = isOwner() && (!viewing || asSelf()) && company;
  const people = boss ? teamPeople().filter(p => !p.self) : [];
  if (boss && statWho !== 'me' && statWho !== 'team' && !people.some(p => p.uid === statWho)) statWho = 'me';
  const [from, to] = statBounds(), year = statRange.preset === 'year';
  const head = `<h1 class="center">Statistik</h1>
  ${boss ? `<div class="group whopick">
    ${ADMIN_APP ? '' : firmSwitchHtml() || `<div class="row"><span>Firma</span><span><b>${esc(company.name)}</b></span></div>`}
    <label class="row"><span>Ansicht</span><select onchange="setWho(this.value)">
      <option value="me" ${statWho === 'me' ? 'selected' : ''}>Ich</option>
      <option value="team" ${statWho === 'team' ? 'selected' : ''}>Ganze Firma (${teamPeople().length} ${teamPeople().length === 1 ? 'Person' : 'Personen'})</option>
      ${people.length ? `<optgroup label="Mitarbeiter">${people.map(p => `<option value="${esc(p.uid)}" ${statWho === p.uid ? 'selected' : ''}>${esc(p.name)}${p.boss ? ' (GF)' : ''}</option>`).join('')}</optgroup>` : ''}
    </select></label></div>` : ''}
  <div class="statbar"><button class="pill sm ${year ? 'sel' : ''}" onclick="setStat('year')">Dieses Jahr</button><button class="pill sm ${year ? '' : 'sel'}" onclick="openRange()">📅 ${year ? 'Zeitraum' : statLabel()} ▾</button></div>
  <p class="center muted small">${dmy(from)} – ${dmy(to)}</p>`;
  if (!boss || statWho === 'me') { view.innerHTML = head + statsHtml(data, null); return; }
  const loading = `<p class="center muted" style="margin-top:20vh">Lädt …</p>`;
  if (statWho === 'team') {
    const uids = teamPeople().map(p => p.uid), ready = uids.every(u => teamData[u]);
    view.innerHTML = head + (ready ? teamStatsHtml(from, to) : loading);
    teamLoad(uids).then(() => { if (!ready && tab === 'stats' && statWho === 'team') render(); });
    return;
  }
  const p = people.find(x => x.uid === statWho), td = teamData[statWho];
  view.innerHTML = head + (td?.d ? `<p class="center" style="margin:-4px 0 8px"><b>${esc(p.name)}</b>${p.boss ? ' <span class="badge-gf">GF</span>' : ''}</p>` + statsHtml(td.d, p)
    : td?.err ? `<p class="center red">Zeiten konnten nicht geladen werden: ${esc(td.err)}</p>` : loading);
  if (!td?.d) teamLoad([statWho]).then(() => { if (tab === 'stats' && statWho === p.uid) render(); });
}
// Übersicht der ganzen Firma: Summen und eine Zeile pro Person
function teamStatsHtml(from, to) {
  const t = today(), until = to < t ? to : t;
  const rows = teamPeople().map(p => {
    const d = teamData[p.uid]?.d; if (!d) return null;
    const c = makeCalc(d, Date.now()), all = c.range(from, to), past = all.filter(x => x.d <= t);
    const y = until.slice(0, 4), yd = c.range(y + '-01-01', y + '-12-31');
    return { p, net: sum(past, 'net'), soll: sum(past, 'soll'), bal: c.balance(until), days: past.filter(x => x.net > 0).length,
      vac: countAbs(all, 'urlaub'), vacLeft: (+d.settings.vacation || 0) - countAbs(yd, 'urlaub'), sick: countAbs(all, 'krank'), kid: countAbs(all, 'kindkrank'), unpaid: countAbs(all, 'unbezahlt'),
      open: openState(d.sessions) };
  }).filter(Boolean);
  const tot = k => rows.reduce((a, r) => a + r[k], 0);
  const sick = tot('sick'), net = tot('net'), soll = tot('soll');
  return `<div class="label">Überblick Firma</div>
  <div class="kpis">
    <div class="kpi"><b>${hours(net)}</b><span>Gearbeitet gesamt</span></div>
    <div class="kpi"><b class="${cls(net - soll)}">${hm(net - soll, true)}</b><span>Differenz zum Soll</span></div>
    <div class="kpi"><b>${tot('vac')}</b><span>Urlaubstage</span></div>
    <div class="kpi"><b>${sick + tot('kid')}</b><span>Krankheitstage${tot('kid') ? ' inkl. Kind krank' : ''}</span></div>
  </div>
  <div class="label">Pro Person</div>
  ${rows.map(r => `<button class="card teamstat" onclick="setWho('${r.p.self ? 'me' : r.p.uid}')">
    <div class="ts-head"><b>${openLabel(r.open)}${esc(r.p.name)}${r.p.self ? ' <span class="muted">(du)</span>' : ''}${r.p.boss ? ' <span class="badge-gf">GF</span>' : ''}</b><span class="muted">›</span></div>
    <div class="ts-grid">
      <span><b>${hours(r.net)}</b><small>Gearbeitet</small></span>
      <span><b class="${cls(r.net - r.soll)}">${hm(r.net - r.soll, true)}</b><small>Differenz</small></span>
      <span><b class="${cls(r.bal)}">${hm(r.bal, true)}</b><small>Konto</small></span>
      <span><b>${r.days}</b><small>Arbeitstage</small></span>
      <span><b>${r.vac}</b><small>Urlaub · Rest ${r.vacLeft}</small></span>
      <span><b>${r.sick}</b><small>Krank${r.kid ? ` · Kind ${r.kid}` : ''}${r.unpaid ? ` · Unbez. ${r.unpaid}` : ''}</small></span>
    </div></button>`).join('')}
  ${prjStatsHtml(teamPeople().map(p => teamData[p.uid]?.d).filter(Boolean), from, to, true)}
  <p class="hint">Konto = Überstundenkonto am ${dmy(until)}. Rest = verbleibende Urlaubstage im Jahr ${until.slice(0, 4)}. Tippe auf eine Person für alle Details.</p>
  <button class="pill wide" onclick="openPayroll()">📤 Zeitraum für die Lohnabrechnung exportieren</button>`;
}
function statsHtml(d, who) {  // who: null = eigene Daten, sonst { uid, name } eines Mitarbeiters
  const c = makeCalc(d, Date.now()), t = today(), [from, to] = statBounds(), until = to < t ? to : t;
  const all = c.range(from, to), past = all.filter(x => x.d <= t), worked = past.filter(x => x.net > 0);
  const net = sum(past, 'net'), soll = sum(past, 'soll'), diff = net - soll, s = stats(all);
  const short = (parseYmd(to) - parseYmd(from)) / 86400000 <= 62;
  const buckets = [];
  for (const x of all) {
    const k = short ? 'KW ' + isoWeek(x.d) : MSHORT[+x.d.slice(5, 7) - 1] + (from.slice(0, 4) !== to.slice(0, 4) ? " '" + x.d.slice(2, 4) : '');
    let b = buckets.at(-1);
    if (!b || b.label !== k) buckets.push(b = { label: k, v: 0, soll: 0, future: true });
    b.v += x.net; if (x.d <= t) { b.soll += x.soll; b.future = false; }
  }
  buckets.forEach(b => b.color = b.future ? 'var(--future)' : progColor(b.soll ? Math.round(b.v / b.soll * 100) : 100));
  const wd = [1, 2, 3, 4, 5, 6, 0].map(i => { const ds = worked.filter(x => parseYmd(x.d).getDay() === i); return { label: WD[i].slice(0, 2), v: ds.length ? sum(ds, 'net') / ds.length : 0, color: 'var(--accent)' }; });
  const longest = worked.reduce((a, x) => !a || x.net > a.net ? x : a, null);
  const earliest = worked.reduce((a, x) => !a || minOfDay(x.sess[0].s) < minOfDay(a.sess[0].s) ? x : a, null);
  const holi = all.filter(x => x.holiday && x.planned).length, year = statRange.preset === 'year';
  const row = (l, v, k = '') => `<div class="row"><span>${l}</span><span class="${k}">${v}</span></div>`;
  const bal = who ? `<div class="kpi"><b class="${cls(c.balance(until))}">${hm(c.balance(until), true)}</b><span>Überstundenkonto</span></div>`
    : `<button class="kpi" onclick="openBalance()"><b class="${cls(c.balance(until))}">${hm(c.balance(until), true)}</b><span>Überstundenkonto ›</span></button>`;
  const vacYear = (() => { const y = until.slice(0, 4), yd = c.range(y + '-01-01', y + '-12-31'); return { used: countAbs(yd, 'urlaub'), total: +d.settings.vacation || 0, y }; })();
  return `<div class="label">Überblick</div>
  <div class="kpis">
    <div class="kpi"><b>${hours(net)}</b><span>Gearbeitet</span></div>
    <div class="kpi"><b>${hours(soll)}</b><span>Soll bis ${dmy(until).slice(0, 6)}</span></div>
    <div class="kpi"><b class="${cls(diff)}">${hm(diff, true)}</b><span>Differenz</span></div>
    ${bal}
  </div>

  <div class="label">Verlauf (${short ? 'Wochen' : 'Monate'})</div>
  <div class="card">${chart(buckets)}<p class="hint" style="margin:8px 0 0">Balken = gearbeitete Stunden, Strich = Soll. Die Farbe zeigt, wie viel vom Soll erreicht ist.</p></div>

  <div class="label">Arbeitszeiten</div>
  <div class="group">
    ${row('Tage gearbeitet', worked.length)}${row('Ø pro Arbeitstag', worked.length ? dur(net / worked.length) : '–')}
    ${row('Ø Beginn', s.start)}${row('Ø Ende', s.end)}
    ${row('Längster Tag', longest ? `${dur(longest.net)} · ${dmy(longest.d).slice(0, 6)}` : '–')}
    ${row('Frühester Beginn', earliest ? `${tod(earliest.sess[0].s)} · ${dmy(earliest.d).slice(0, 6)}` : '–')}
  </div>
  <div class="card">${chart(wd, 90)}<p class="hint" style="margin:8px 0 0">Ø Stunden pro Wochentag</p></div>

  <div class="label">Abwesenheiten</div>
  <div class="group">
    ${row('Urlaubstage', countAbs(all, 'urlaub'))}${row(`Urlaub ${vacYear.y}: genommen / Anspruch`, `${vacYear.used} / ${vacYear.total} · Rest ${vacYear.total - vacYear.used}`)}${row('Krankheitstage', countAbs(all, 'krank'))}
    ${row('Kind krank', countAbs(all, 'kindkrank'))}${row('Unbezahlter Urlaub', countAbs(all, 'unbezahlt'))}
    ${row('Feiertage (an Arbeitstagen)', holi)}
  </div>

  ${prjStatsHtml([d], from, to)}

  <div class="label">Mehr</div>
  <div class="group">${who ? `
    <button class="row" onclick="viewMember(${jsArg(who.uid)})"><span>Kalender von ${esc(who.name)} öffnen (Zeiten ansehen und korrigieren)</span><span class="muted">›</span></button>` : `
    <button class="row" onclick="openBalance()"><span>Überstunden Tag für Tag</span><span class="muted">›</span></button>
    <button class="row" onclick="openExport('${from}', '${to}')"><span>Zeitraum exportieren (Excel, CSV, Kalender)</span><span class="muted">›</span></button>`}
  </div>`;
}

// ---------- überstunden-erklärung & korrekturen ----------
function openBalance() {
  const c = calc(), st = data.settings, t = today(), po = c.payouts();
  const months = [];
  for (let d = st.since; d <= t; d = addDays(d, 1)) {
    const x = c.day(d), k = d.slice(0, 7);
    let m = months.at(-1);
    if (!m || m.k !== k) months.push(m = { k, rows: [], change: 0 });
    m.change += x.diff + x.adj;
    if (x.diff || x.adj || note(x)) m.rows.push(x);
    m.end = c.balance(d);
  }
  const box = x => `<div class="dbox ${cls(x.diff + x.adj)}"><b>${x.d.slice(8)}</b><span>${MSHORT[+x.d.slice(5, 7) - 1]}</span><span>${WD[parseYmd(x.d).getDay()].slice(0, 2)}</span></div>`;
  const text = x => {
    const out = [];
    if (x.soll || x.net) out.push(`<b>${dur(x.net)} von ${dur(x.soll)}</b><div class="muted small">${x.diff > 0 ? `Du hast ${dur(x.diff)} mehr gearbeitet` : x.diff < 0 ? `Du hast ${dur(-x.diff)} weniger gearbeitet` : 'Genau dein Soll'}${note(x) ? ' · ' + esc(note(x)) : ''}</div>`);
    else out.push(`<b>${esc(note(x)) || 'Kein Soll'}</b>`);
    for (const a of (data.adjustments || []).filter(a => a.d === x.d)) out.push(`<div class="small" style="color:var(--accent)">Korrektur ${hm(a.min * MIN, true)}${a.note ? ': ' + esc(a.note) : ''}</div>`);
    return out.join('');
  };
  sheet(`<div class="sheet-head"><h2>Überstunden</h2><button class="pill sm" onclick="closeSheet()">Fertig</button></div>
  <p class="hint">Die Werte rechts laufen fortlaufend: Jeder Tag addiert seine Differenz (Netto minus Soll). An Tagen ohne Soll und ohne Arbeit ändert sich nichts.</p>
  <div class="group">
    <div class="row"><span>Startsaldo (${dmy(st.since)})</span><span class="${cls(st.startBalance * MIN)}">${hm(st.startBalance * MIN, true)}</span></div>
    <div class="row"><span><b>Stand heute</b></span><span class="${cls(c.balance(t))}"><b>${hm(c.balance(t), true)}</b></span></div>
  </div>
  <button class="pill wide" onclick="adjForm()">+ Korrektur buchen</button>
  ${months.slice().reverse().map((m, i) => `<details class="month" ${i === 0 ? 'open' : ''}><summary><span>${MONTHS[+m.k.slice(5) - 1]} ${m.k.slice(0, 4)}</span><span class="badge2 ${cls(m.end)}">${hm(m.end, true)}</span></summary>
    <div class="muted small" style="margin:0 6px 8px">Veränderung im Monat: ${hm(m.change, true)}${po[m.k] ? ` · ausgezahlt: ${hm(po[m.k])} Std.` : ''}</div>
    ${m.rows.slice().reverse().map(x => `<div class="brow">${box(x)}<div class="btext">${text(x)}</div><span class="badge2 ${cls(c.balance(x.d))}">${hm(c.balance(x.d), true)}</span></div>`).join('') || '<p class="muted small center">Keine Veränderung</p>'}
  </details>`).join('')}
  ${(data.adjustments || []).length ? `<div class="label">Korrekturen</div><div class="group">${data.adjustments.slice().sort((a, b) => b.d.localeCompare(a.d)).map(a => `<div class="row"><span>${dmy(a.d)} · <span class="${cls(a.min)}">${hm(a.min * MIN, true)}</span><div class="muted small">${esc(a.note || '')}</div></span><button class="del" onclick="delAdj(${jsArg(a.id)})">Löschen</button></div>`).join('')}</div>` : ''}`);
}
function adjForm() {
  sheet(`<div class="sheet-head"><button class="pill sm red" onclick="openBalance()">Abbrechen</button><button class="pill sm green" onclick="saveAdj()">Speichern</button></div>
  <h2>Korrektur buchen</h2>
  <div class="group">
    <label class="row"><span>Datum</span><input id="adate" type="date" value="${esc(today())}"></label>
    <label class="row"><span>Art</span><select id="asign"><option value="1">Gutschrift (+)</option><option value="-1">Abzug (−)</option></select></label>
    <label class="row"><span>Stunden</span><input id="amin" class="short" placeholder="2:30" inputmode="numeric"></label>
    <label class="row"><span>Notiz</span><input id="anote" placeholder="z. B. Überstunden abgefeiert"></label>
  </div>
  <p class="hint">Für Buchungen, die keine Arbeitszeit sind: abgefeierte Überstunden, Gutschriften vom Geschäftsführer, Ausgleich aus einer alten App. Erst ab dem Startdatum (${dmy(data.settings.since)}) wirksam.</p>`);
}
function saveAdj() {
  const d = $('#adate').value, m = parseHm($('#amin').value);
  if (!d || !m || m < 0) return alert('Bitte Datum und Stunden (z. B. 2:30) eintragen.');
  data.adjustments.push({ id: Date.now().toString(36), d, min: m * +$('#asign').value, note: $('#anote').value.trim() });
  save(); render(); openBalance();
}
function delAdj(id) {
  if (!confirm('Korrektur löschen?')) return;
  data.adjustments = data.adjustments.filter(a => a.id !== id); save(); render(); openBalance();
}

// ---------- export ----------
const XLSX_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
function loadScript(src) {
  return new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`) && window.XLSX) return res();
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Excel-Modul konnte nicht geladen werden (Internet?)'));
    document.head.append(s);
  });
}
const COLS = {
  date: 'Datum', wd: 'Wochentag', times: 'Von – Bis', prj: 'Projekte', gross: 'Brutto', pause: 'Pause', net: 'Netto', soll: 'Soll', diff: 'Differenz', bal: 'Überstundenkonto', note: 'Bemerkung',
};
const DEF_COLS = ['date', 'wd', 'times', 'prj', 'net', 'soll', 'diff', 'bal', 'note'];
function exportPrefs() {
  try { return { cols: DEF_COLS, dec: false, ...JSON.parse(localStorage.getItem('stempeluhr-export')) }; } catch { return { cols: DEF_COLS, dec: false }; }
}
function openExport(from, to) {
  if (needPro()) return;
  const p = exportPrefs(), [mf, mt] = monthBounds(month.y, month.m);
  sheet(`<div class="sheet-head"><h2>Exportieren</h2><button class="pill sm" onclick="closeSheet()">Abbrechen</button></div>
  <div class="group">
    <label class="row"><span>Format</span><select id="xfmt" onchange="$('#xcols').hidden = this.value === 'ics'"><option value="xlsx">Excel (.xlsx)</option><option value="csv">CSV</option><option value="ics">Kalender (.ics)</option></select></label>
    <label class="row"><span>Von</span><input id="xfrom" type="date" value="${esc(from || mf)}"></label>
    <label class="row"><span>Bis</span><input id="xto" type="date" value="${esc(to || mt)}"></label>
  </div>
  <div id="xcols">
    <div class="label">Spalten</div>
    <div class="group">${Object.entries(COLS).map(([k, l]) => `<label class="row"><span>${l}</span><input type="checkbox" class="xcol" value="${esc(k)}" ${p.cols.includes(k) ? 'checked' : ''}></label>`).join('')}</div>
    <div class="group"><label class="row"><span>Zeiten als Dezimalstunden (8,5 statt 08:30)</span><input type="checkbox" id="xdec" ${p.dec ? 'checked' : ''}></label></div>
  </div>
  <p class="hint">Die Kalenderdatei enthält deine Arbeitszeiten und Abwesenheiten. Öffne sie auf dem iPhone, dann fragt der Kalender, ob er sie übernehmen soll.</p>
  <button class="big" onclick="doExport()">Exportieren</button>`);
}
function rowsFor(d, from, to, cols, dec) {
  const c = makeCalc(d, Date.now()), t = today();
  const f = ms => dec ? Math.round(ms / HOUR * 100) / 100 : hm(ms, ms < 0);
  return c.range(from, to).map(x => cols.map(k => ({
    date: dmy(x.d), wd: WD[parseYmd(x.d).getDay()], times: span(x, ' - '),
    gross: x.gross ? f(x.gross) : '', pause: x.gross ? f(x.pause) : '', net: x.gross ? f(x.net) : '', soll: x.soll ? f(x.soll) : '',
    diff: x.d <= t && (x.soll || x.gross) ? (dec ? f(x.diff) : hm(x.diff, true)) : '',
    bal: x.d <= t ? (dec ? f(c.balance(x.d)) : hm(c.balance(x.d), true)) : '', note: note(x), prj: prjDayText(x.sess),
  })[k]));
}
async function doExport() {
  const fmt = $('#xfmt').value, from = $('#xfrom').value, to = $('#xto').value;
  if (!from || !to || to < from) return alert('Bitte einen gültigen Zeitraum wählen.');
  const cols = [...document.querySelectorAll('.xcol:checked')].map(e => e.value), dec = $('#xdec').checked;
  try { localStorage.setItem('stempeluhr-export', JSON.stringify({ cols, dec })); } catch {}
  const who = (data.settings.name || 'Arbeitszeit').replace(/[^\wäöüÄÖÜß-]+/g, '_'), name = `${who}_${from}_bis_${to}`;
  if (fmt === 'ics') return deliver(new Blob([icsFor(data, from, to)], { type: 'text/calendar' }), name + '.ics');
  if (!cols.length) return alert('Bitte mindestens eine Spalte wählen.');
  const head = cols.map(k => COLS[k]), rows = rowsFor(data, from, to, cols, dec);
  if (fmt === 'csv') {
    const cell = v => typeof v === 'number' ? String(v).replace('.', ',') : /[;"\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v;
    const csv = '﻿' + [head, ...rows].map(r => r.map(cell).join(';')).join('\r\n');
    return deliver(new Blob([csv], { type: 'text/csv' }), name + '.csv');
  }
  try {
    await loadScript(XLSX_SRC);
    const wb = XLSX.utils.book_new(), ws = XLSX.utils.aoa_to_sheet([head, ...rows]);
    ws['!cols'] = cols.map(k => ({ wch: k === 'note' ? 30 : k === 'times' ? 16 : 12 }));
    XLSX.utils.book_append_sheet(wb, ws, 'Arbeitszeit');
    deliver(new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name + '.xlsx');
  } catch (e) { alert(e.message); }
}
function icsFor(d, from, to) {
  const z = n => String(n).padStart(2, '0');
  const utc = ms => { const x = new Date(ms); return `${x.getUTCFullYear()}${z(x.getUTCMonth() + 1)}${z(x.getUTCDate())}T${z(x.getUTCHours())}${z(x.getUTCMinutes())}00Z`; };
  const day = s => s.replace(/-/g, ''), txt = s => String(s).replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const stamp = utc(Date.now()), ev = [];
  for (const x of d.sessions) {
    const dd = ymd(new Date(x.s));
    if (dd < from || dd > to || x.e == null) continue;
    ev.push(['BEGIN:VEVENT', `UID:s${x.s}@stempeluhr`, `DTSTAMP:${stamp}`, `DTSTART:${utc(x.s)}`, `DTEND:${utc(x.e)}`, 'SUMMARY:Arbeit', 'END:VEVENT']);
  }
  for (const a of d.absences) {
    if (a.to < from || a.from > to) continue;
    ev.push(['BEGIN:VEVENT', `UID:a${a.id}@stempeluhr`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day(a.from)}`, `DTEND;VALUE=DATE:${day(addDays(a.to, 1))}`,
      `SUMMARY:${txt(TYPES[a.type] + (a.comment ? ': ' + a.comment : ''))}`, 'TRANSP:TRANSPARENT', 'END:VEVENT']);
  }
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Stempeluhr//DE', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Arbeitszeit', ...ev.flat(), 'END:VCALENDAR'].join('\r\n');
}

// Geschäftsführer: alle Mitarbeiter eines Monats als Excel (Übersicht + ein Blatt pro Person)
function openTeamExport() {
  const n = new Date();
  sheet(`<div class="sheet-head"><h2>Team exportieren</h2><button class="pill sm" onclick="closeSheet()">Abbrechen</button></div>
  <div class="group"><label class="row"><span>Monat</span><input type="month" id="tmonth" value="${n.getFullYear()}-${pad(n.getMonth() + 1)}"></label></div>
  <p class="hint">Excel-Datei mit einer Übersicht (Soll, Ist, Differenz, Überstundenkonto, Urlaub, Krankheit) und einem Blatt pro Mitarbeiter mit allen Tagen.</p>
  <button class="big" onclick="doTeamExport()">Excel erstellen</button>`);
}
async function doTeamExport() {
  const [y, m] = $('#tmonth').value.split('-').map(Number);
  if (!y) return;
  const [from, to] = monthBounds(y, m - 1), t = today(), stand = to < t ? to : t, cols = DEF_COLS, dec = exportPrefs().dec;
  try {
    await loadScript(XLSX_SRC);
    const wb = XLSX.utils.book_new(), over = [['Name', 'Soll', 'Gearbeitet', 'Differenz', `Überstundenkonto (${dmy(stand)})`, 'Urlaubstage', 'Krankheitstage']], sheets = [];
    for (const mem of teamPeople()) {
      const d = await empLoad(mem.uid);
      if (!d) continue;
      const c = makeCalc(d, Date.now()), days = c.range(from, to), past = days.filter(x => x.d <= stand);
      over.push([mem.name, hm(sum(days, 'soll')), hm(sum(days, 'net')), hm(sum(past, 'diff'), true), hm(c.balance(stand), true), countAbs(days, 'urlaub'), countAbs(days, 'krank')]);
      sheets.push([mem.name.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31) || 'Mitarbeiter', [cols.map(k => COLS[k]), ...rowsFor(d, from, to, cols, dec)]]);
    }
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(over), 'Übersicht');
    const used = new Set(['Übersicht']);
    for (let [n, aoa] of sheets) { let k = n, i = 2; while (used.has(k)) k = n.slice(0, 28) + ' ' + i++; used.add(k); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), k); }
    deliver(new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      `${company.name.replace(/[^\wäöüÄÖÜß-]+/g, '_')}_${y}-${pad(m)}.xlsx`);
  } catch (e) { alert('Export fehlgeschlagen: ' + e.message); }
}

// ---------- Lohn-Export / Schnittstellen (Geschäftsführer) ----------
// Lexware & Co. haben für Arbeitszeiten keine Online-Schnittstelle. Die App erzeugt eine Importdatei,
// die die Lohnsoftware einliest. Einstellungen liegen in companies/{cid}/admin/settings: alle Geschäftsführer
// teilen sie, Mitarbeiter sehen keine Personalnummern der Kollegen.
const PAY_SOFT = {
  lexware: { name: 'Lexware lohn+gehalt', enc: 'win', hint: 'In Lexware lohn+gehalt: Datei → Import → Lohndaten (Bewegungsdaten). Beim ersten Mal ordnest du die Spalten zu, Lexware merkt sich das.' },
  datev: { name: 'DATEV Lohn (Bewegungsdaten)', enc: 'win', hint: 'Für DATEV LODAS bzw. Lohn und Gehalt über den ASCII-Import. Personalnummern und Lohnarten mit dem Steuerbüro abstimmen.' },
  other: { name: 'Andere Lohnsoftware (CSV)', enc: 'utf8', hint: 'Allgemeine CSV-Datei mit Semikolon, die fast jede Lohnsoftware einlesen kann.' },
};
const PAY_LA = [['work', 'Arbeitsstunden', 'Std.', '1000'], ['over', 'Überstunden', 'Std.', '1100'], ['vac', 'Urlaub', 'Tage', '1200'], ['sick', 'Krankheit', 'Tage', '1300']];
const payStored = () => companyAdmin.payroll || data.settings.payroll;
const payHas = () => !!payStored()?.soft;
const payCfg = () => ({ soft: 'lexware', day: 'last', content: 'sum', la: {}, pnr: {}, last: '', ...(payStored() || {}) });
const ymKey = (y, m) => `${y}-${pad(m + 1)}`;
const ymName = k => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' }); };
// Für welchen Monat ist der Export zuletzt fällig geworden?
function payDueMonth(cfg = payCfg(), now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate(), lastDay = new Date(y, m + 1, 0).getDate();
  if (cfg.day === 'last') return d === lastDay ? ymKey(y, m) : ymKey(new Date(y, m - 1, 1).getFullYear(), new Date(y, m - 1, 1).getMonth());
  const back = d >= +cfg.day ? 1 : 2, t = new Date(y, m - back, 1);
  return ymKey(t.getFullYear(), t.getMonth());
}
function payDue() { if (!isOwner() || viewing || !payHas()) return null; const k = payDueMonth(); return (payCfg().last || '') >= k ? null : k; }
function payDueHtml() {
  const k = payDue(); if (!k) return '';
  return `<div class="card paydue"><b>📤 Lohn-Export für ${ymName(k)} ist fällig</b><div class="muted small">${PAY_SOFT[payCfg().soft].name}</div>
    <button class="pill wide sel" onclick="openPayroll('${k}')">Jetzt exportieren</button></div>`;
}
function openPayroll(month) {
  const cfg = payCfg(), act = teamPeople();
  const k = month || payDueMonth(cfg);
  sheet(`<div class="sheet-head"><button class="pill sm back" aria-label="Zurück" onclick="openTopic('team')">‹</button><button class="pill sm" onclick="openPaySettings()">⚙︎ Schnittstelle</button></div>
  <h2>Lohn-Export</h2>
  <div class="label">Zeitraum</div>
  <div class="group">
    <label class="row"><span>Monat</span><input type="month" id="pmonth" value="${esc(k)}" onchange="$('#pfrom').value=''; $('#pto').value=''"></label>
    <label class="row"><span>oder von</span><input type="date" id="pfrom"></label>
    <label class="row"><span>bis</span><input type="date" id="pto"></label>
  </div>
  <div class="label">Mitarbeiter</div>
  <div class="group">
    <label class="row"><span><b>Alle Mitarbeiter</b></span><input type="checkbox" switch id="pall" checked onchange="document.querySelectorAll('.pmem').forEach(c => c.checked = this.checked)"></label>
    ${act.map(m => `<label class="row"><span>${esc(m.name)}${m.self ? ' <span class="muted">(du)</span>' : ''}${m.boss ? ' <span class="badge-gf">GF</span>' : ''}<div class="muted small">${cfg.pnr[m.uid] ? 'Personalnr. ' + esc(cfg.pnr[m.uid]) : '<span class="red">Keine Personalnummer</span>'}</div></span><input type="checkbox" class="pmem" value="${esc(m.uid)}" checked onchange="$('#pall').checked = [...document.querySelectorAll('.pmem')].every(c => c.checked)"></label>`).join('')}
  </div>
  <div class="label">Format</div>
  <div class="group">
    <label class="row"><span>Für</span><select id="psoft">${Object.entries(PAY_SOFT).map(([v, x]) => `<option value="${esc(v)}" ${cfg.soft === v ? 'selected' : ''}>${x.name}</option>`).join('')}<option value="xlsx">Excel (Übersicht und alle Tage)</option></select></label>
    <label class="row"><span>Inhalt</span><select id="pcontent"><option value="sum" ${cfg.content === 'sum' ? 'selected' : ''}>Monatssummen je Lohnart</option><option value="days" ${cfg.content === 'days' ? 'selected' : ''}>Jeden Arbeitstag einzeln</option></select></label>
  </div>
  <p class="hint">${PAY_SOFT[cfg.soft]?.hint || ''}</p>
  <button class="big" onclick="doPayroll()">Exportieren</button>`);
  currentTopic = 'payroll';   // Firmen-Updates sollen dieses Fenster nicht durch die Team-Ansicht ersetzen
}
function openPaySettings() {
  const cfg = payCfg(), act = teamPeople();
  sheet(`<div class="sheet-head"><button class="pill sm back" aria-label="Zurück" onclick="openPayroll()">‹</button><button class="pill sm green" onclick="savePaySettings()">Speichern</button></div>
  <h2>Schnittstelle</h2>
  <div class="group">
    <label class="row"><span>Lohnsoftware</span><select id="ssoft">${Object.entries(PAY_SOFT).map(([v, x]) => `<option value="${esc(v)}" ${cfg.soft === v ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
    <label class="row"><span>Export fällig</span><select id="sday"><option value="last" ${cfg.day === 'last' ? 'selected' : ''}>Am letzten Tag des Monats</option>${Array.from({ length: 28 }, (_, i) => i + 1).map(d => `<option value="${esc(d)}" ${+cfg.day === d ? 'selected' : ''}>Am ${d}. des Folgemonats</option>`).join('')}</select></label>
    <label class="row"><span>Inhalt</span><select id="scontent"><option value="sum" ${cfg.content === 'sum' ? 'selected' : ''}>Monatssummen je Lohnart</option><option value="days" ${cfg.content === 'days' ? 'selected' : ''}>Jeden Arbeitstag einzeln</option></select></label>
  </div>
  <p class="hint">Am Stichtag erinnert dich die App im Team-Bereich und beim Öffnen. Später kann die Datei auch automatisch per E-Mail kommen.</p>
  <div class="label">Lohnarten</div>
  <div class="group">${PAY_LA.map(([k, n, u, ex]) => `<label class="row"><span>${n} <span class="muted small">(${u})</span></span><input class="short" id="sla_${k}" inputmode="numeric" placeholder="z. B. ${ex}" value="${esc(cfg.la[k] || '')}"></label>`).join('')}</div>
  <p class="hint">Die Nummern stehen in deiner Lohnsoftware bei den Lohnarten. Leer = diese Zeile wird nicht exportiert.</p>
  <div class="label">Personalnummern</div>
  ${act.length ? `<div class="group">${act.map(m => `<label class="row"><span>${esc(m.name)}</span><input class="short spnr" data-uid="${esc(m.uid)}" inputmode="numeric" placeholder="Nr." value="${esc(cfg.pnr[m.uid] || '')}"></label>`).join('')}</div>` : '<p class="muted center">Noch keine Mitarbeiter.</p>'}
  <p class="hint">So findet die Lohnsoftware den richtigen Mitarbeiter. Die Nummer steht in der Lohnsoftware beim Mitarbeiter.</p>`);
  currentTopic = 'payroll';
}
async function savePaySettings() {
  const cfg = payCfg();
  const payroll = { soft: $('#ssoft').value, day: $('#sday').value, content: $('#scontent').value, last: cfg.last || '',
    la: Object.fromEntries(PAY_LA.map(([k]) => [k, $('#sla_' + k).value.trim()])),
    pnr: { ...cfg.pnr, ...Object.fromEntries([...document.querySelectorAll('.spnr')].map(e => [e.dataset.uid, e.value.trim()])) } };
  try { await saveAdmin({ payroll }); openPayroll(); } catch (e) { cloudError(e); }
}
// Windows-Zeichensatz (für Lexware/DATEV, die Umlaute sonst falsch anzeigen)
function cp1252(str) {
  const map = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '–': 0x96, '—': 0x97, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94 };
  return Uint8Array.from([...str].map(ch => { const c = ch.charCodeAt(0); return c < 256 ? c : map[ch] ?? 63; }));
}
async function doPayroll() {
  const cfg = payCfg(), soft = $('#psoft').value, content = $('#pcontent').value;
  let from = $('#pfrom').value, to = $('#pto').value, mk = $('#pmonth').value;
  if (from || to) { if (!from || !to || to < from) return alert('Bitte einen gültigen Zeitraum wählen.'); mk = ''; }
  else { if (!mk) return alert('Bitte einen Monat wählen.'); const [y, m] = mk.split('-').map(Number); [from, to] = monthBounds(y, m - 1); }
  const uids = [...document.querySelectorAll('.pmem:checked')].map(c => c.value);
  if (!uids.length) return alert('Bitte mindestens einen Mitarbeiter auswählen.');
  const missing = teamPeople().filter(m => uids.includes(m.uid) && !cfg.pnr[m.uid]);
  if (soft !== 'xlsx' && soft !== 'other' && missing.length && !confirm(`Ohne Personalnummer: ${missing.map(m => m.name).join(', ')}.\nDie Lohnsoftware kann diese Zeilen nicht zuordnen. Trotzdem exportieren?\n(Personalnummern trägst du unter ⚙︎ Schnittstelle ein.)`)) return;
  const fname = `${company.name.replace(/[^\wäöüÄÖÜß-]+/g, '_')}_Lohn_${mk || from + '_bis_' + to}`;
  try {
    if (soft === 'xlsx') {
      await doTeamExportRange(from, to, uids, fname);
    } else {
      const dec = v => (Math.round(v * 100) / 100).toFixed(2).replace('.', ','), t = today(), stand = to < t ? to : t;
      const q = v => /[;"\n]/.test(v) ? '"' + String(v).replace(/"/g, '""') + '"' : v;
      const rows = content === 'sum'
        ? [['Personalnummer', 'Name', 'Lohnart', 'Bezeichnung', 'Menge', 'Einheit', 'Von', 'Bis']]
        : [['Personalnummer', 'Name', 'Datum', 'Beginn', 'Ende', 'Pause (Std.)', 'Stunden', 'Lohnart', 'Abwesenheit']];
      for (const mem of teamPeople().filter(m => uids.includes(m.uid))) {
        const d = await empLoad(mem.uid); if (!d) continue;
        const c = makeCalc(d, Date.now()), days = c.range(from, to), past = days.filter(x => x.d <= stand);
        const pnr = cfg.pnr[mem.uid] || '';
        if (content === 'sum') {
          const val = { work: sum(days, 'net') / HOUR, over: Math.max(0, sum(past, 'diff')) / HOUR, vac: countAbs(days, 'urlaub'), sick: countAbs(days, 'krank') };
          for (const [k, n, u] of PAY_LA) if ((cfg.la[k] || soft === 'other') && val[k]) rows.push([pnr, mem.name, cfg.la[k] || '', n, u === 'Tage' ? String(val[k]) : dec(val[k]), u === 'Tage' ? 'Tage' : 'Stunden', dmy(from), dmy(to)]);
        } else {
          for (const x of days) {
            if (!x.gross && !x.absence) continue;
            const first = x.sess[0], last = x.sess[x.sess.length - 1];
            rows.push([pnr, mem.name, dmy(x.d), first ? tod(first.s) : '', last?.e ? tod(last.e) : '', x.gross ? dec(x.breakTotal / HOUR) : '', x.gross ? dec(x.net / HOUR) : '', x.gross ? cfg.la.work || '' : '', x.absence ? TYPES[x.absence.type] || x.absence.type : (x.holiday || '')]);
          }
        }
      }
      const text = rows.map(r => r.map(v => q(String(v))).join(';')).join('\r\n') + '\r\n';
      const win = PAY_SOFT[soft].enc === 'win';
      await deliver(new Blob([win ? cp1252(text) : '﻿' + text], { type: 'text/csv' }), fname + '.csv');
    }
    if (mk && (!cfg.last || mk > cfg.last)) await saveAdmin({ payroll: { ...cfg, last: mk } });
  } catch (e) { alert('Export fehlgeschlagen: ' + e.message); }
}
async function doTeamExportRange(from, to, uids, fname) {
  const t = today(), stand = to < t ? to : t, cols = DEF_COLS, dec = exportPrefs().dec, cfg = payCfg();
  await loadScript(XLSX_SRC);
  const wb = XLSX.utils.book_new(), over = [['Personalnr.', 'Name', 'Soll', 'Gearbeitet', 'Differenz', `Überstundenkonto (${dmy(stand)})`, 'Urlaubstage', 'Krankheitstage']], sheets = [];
  for (const mem of teamPeople().filter(m => uids.includes(m.uid))) {
    const d = await empLoad(mem.uid); if (!d) continue;
    const c = makeCalc(d, Date.now()), days = c.range(from, to), past = days.filter(x => x.d <= stand);
    over.push([cfg.pnr[mem.uid] || '', mem.name, hm(sum(days, 'soll')), hm(sum(days, 'net')), hm(sum(past, 'diff'), true), hm(c.balance(stand), true), countAbs(days, 'urlaub'), countAbs(days, 'krank')]);
    sheets.push([mem.name.replace(/[[\]:*?/\\]/g, ' ').slice(0, 31) || 'Mitarbeiter', [cols.map(k => COLS[k]), ...rowsFor(d, from, to, cols, dec)]]);
  }
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(over), 'Übersicht');
  const used = new Set(['Übersicht']);
  for (let [n, aoa] of sheets) { let k = n, i = 2; while (used.has(k)) k = n.slice(0, 28) + ' ' + i++; used.add(k); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), k); }
  await deliver(new Blob([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), fname + '.xlsx');
}

// ---------- urlaubsplaner ----------
let planYear = null;
function openPlanner(y) {
  const t = today(), st = data.settings;
  planYear = y || planYear || +t.slice(0, 4);
  const c = calc(), from = String(planYear) === t.slice(0, 4) ? addDays(t, 1) : planYear + '-01-01', to = planYear + '-12-31';
  const used = countAbs(c.range(planYear + '-01-01', to), 'urlaub'), rest = Math.max(0, st.vacation - used);
  const ideas = rest ? bridgeIdeas(c, from, to, rest) : [];
  const wd = d => WD[parseYmd(d).getDay()].slice(0, 2) + ' ' + dmy(d).slice(0, 6);
  sheet(`<div class="sheet-head"><button class="pill sm back" aria-label="Zurück" onclick="openAbsences()">‹</button><h2>Urlaubsplaner</h2></div>
  <div class="navrow" style="margin-top:12px"><button class="pill sm" onclick="openPlanner(${planYear - 1})" ${planYear <= +t.slice(0, 4) ? 'disabled style="opacity:.4"' : ''}>‹</button><button class="pill sm">${planYear}</button><button class="pill sm" onclick="openPlanner(${planYear + 1})">›</button></div>
  <div class="ot-grid"><div class="ot"><b>${rest}</b><span>Resturlaub</span></div><div class="ot"><b>${used}</b><span>schon verplant</span></div></div>
  ${!st.state ? '<p class="badge">Tipp: Stell unter Setup dein Bundesland ein, dann werden auch die regionalen Feiertage berücksichtigt.</p>' : ''}
  ${ideas.length ? `<div class="group">${ideas.map(x => `<div class="row"><span><b>${x.need.length} ${x.need.length === 1 ? 'Urlaubstag' : 'Urlaubstage'} → ${x.len} Tage frei</b>
      <div class="muted small">${wd(x.from)} – ${wd(x.to)} · ${esc(x.holiday)}</div><div class="small" style="color:var(--accent)">Urlaub: ${x.need.map(d => dmy(d).slice(0, 6)).join(', ')}</div></span>
      <button class="pill sm green" onclick="takeBridge('${x.need[0]}', '${x.need.at(-1)}', '${esc(x.holiday)}')">Eintragen</button></div>`).join('')}</div>
    <p class="hint">Sortiert nach Datum. Gezeigt werden nur Brücken, bei denen du für jeden Urlaubstag mindestens 2,5 freie Tage bekommst.</p>`
    : `<p class="muted center">${rest ? 'Keine lohnenden Brückentage mehr in diesem Jahr.' : 'Dein Urlaub für dieses Jahr ist schon verplant.'}</p>`}`);
}
function takeBridge(from, to, hol) {
  data.absences.push({ id: Date.now().toString(36), type: 'urlaub', from, to, hours: 0, comment: 'Brückentag ' + hol });
  save(); render(); openPlanner();
}

// ---------- schulferien ----------
const ferienCache = {};
async function loadFerien(state, y) {
  const k = state + y;
  if (ferienCache[k]) return ferienCache[k];
  try { const c = JSON.parse(localStorage.getItem('ferien-' + k)); if (c && c.t > Date.now() - 30 * 86400000) return ferienCache[k] = c.list; } catch {}
  const r = await fetch(`https://openholidaysapi.org/SchoolHolidays?countryIsoCode=DE&subdivisionCode=DE-${state}&validFrom=${y}-01-01&validTo=${y}-12-31&languageIsoCode=DE`);
  if (!r.ok) throw new Error('Server antwortet nicht (' + r.status + ')');
  const list = (await r.json()).map(h => ({ name: (h.name.find(n => n.language === 'DE') || h.name[0]).text, from: h.startDate, to: h.endDate }));
  try { localStorage.setItem('ferien-' + k, JSON.stringify({ t: Date.now(), list })); } catch {}
  return ferienCache[k] = list;
}
let ferienYear = null;
async function openFerien(y) {
  const st = data.settings, t = today();
  ferienYear = y || ferienYear || +t.slice(0, 4);
  const head = `<div class="sheet-head"><button class="pill sm back" aria-label="Zurück" onclick="openAbsences()">‹</button><h2>Schulferien</h2></div>
  <div class="navrow" style="margin-top:12px"><button class="pill sm" onclick="openFerien(${ferienYear - 1})">‹</button><button class="pill sm">${ferienYear}${st.state ? ' · ' + STATES[st.state] : ''}</button><button class="pill sm" onclick="openFerien(${ferienYear + 1})">›</button></div>`;
  if (!st.state) return sheet(head + '<p class="muted center">Stell zuerst unter Setup dein Bundesland ein.</p>');
  sheet(head + '<p class="muted center">Lädt …</p>');
  try {
    const list = await loadFerien(st.state, ferienYear), c = calc();
    const taken = f => data.absences.some(a => a.from === f.from && a.to === f.to);
    sheet(head + `<div class="group">${list.map((f, i) => `<div class="row"><span><b>${esc(f.name)}</b><div class="muted small">${dmy(f.from)}${f.to !== f.from ? ' – ' + dmy(f.to) : ''} · ${workdays(c, f.from, f.to)} ${workdays(c, f.from, f.to) === 1 ? 'Arbeitstag' : 'Arbeitstage'}</div></span>
      ${taken(f) ? '<span class="muted small">eingetragen</span>' : `<button class="pill sm" onclick="takeFerien(${i})">Übernehmen</button>`}</div>`).join('')}</div>
      <p class="hint">„Übernehmen“ trägt die Ferien als Urlaub ein, das kostet Urlaubstage. Den Typ kannst du danach in den Abwesenheiten ändern, indem du löschst und neu anlegst. Quelle: OpenHolidays.</p>`);
  } catch (e) { sheet(head + `<p class="muted center">Schulferien konnten nicht geladen werden: ${esc(e.message)}</p>`); }
}
function takeFerien(i) {
  const f = ferienCache[data.settings.state + ferienYear][i];
  if (!confirm(`${f.name} (${dmy(f.from)} – ${dmy(f.to)}) als Urlaub eintragen? Das sind ${workdays(calc(), f.from, f.to)} Urlaubstage.`)) return;
  data.absences.push({ id: Date.now().toString(36), type: 'urlaub', from: f.from, to: f.to, hours: 0, comment: f.name });
  save(); render(); openFerien();
}

// ---------- Standort: Orte mit automatischem Start/Stopp ----------
// Hinweis: Eine Web-App bekommt den Standort nur, solange sie geöffnet ist. Geprüft wird beim Öffnen,
// beim Zurückkehren in die App und alle 2 Minuten, solange sie offen ist. Die Koordinaten sind privat.
const LOC_R = [75, 100, 150, 250, 500];
const locNew = () => ({ id: Date.now().toString(36), name: '', lat: null, lng: null, r: 150, color: '#0083ff', def: false, arch: false, minLen: 0,
  enter: { act: 'start', off: false, shift: 0 }, leave: { act: 'stop', off: false, shift: 0 }, from: '00:00', to: '23:59' });
let locDraft = null;
function locListHtml() {
  const L = data.settings.locs || [];
  return `${L.length ? `<div class="group">${L.map((l, i) => `<button class="row" onclick="locForm(${i})">
      <span style="display:flex;align-items:center;gap:12px"><span class="locdot" style="background:${esc(l.color)}"></span>
      <span>${esc(l.name || 'Ohne Namen')}${l.def ? ' <span class="muted small">· Standard</span>' : ''}<div class="muted small">${l.arch ? 'Archiviert' : l.lat == null ? 'Kein Ort gewählt' : locSummary(l)}</div></span></span>
      <span class="muted">›</span></button>`).join('')}</div>` : ''}
    <button class="pill wide" onclick="locForm()">+ Ort hinzufügen</button>
    <p class="hint">Kommst du an einem Ort an, kann die Zeiterfassung automatisch starten, beim Verlassen stoppt sie. Wichtig: Als Web-App sieht Dayliner deinen Standort nur, solange sie geöffnet ist. Öffne die App also kurz, wenn du ankommst oder gehst. Mit dem Zeitversatz kannst du die Zeit dann passend vor- oder zurückstellen. Deine Orte sieht nur du, dein Geschäftsführer nicht. Der App-Support kann sie bei Problemen nur lesen.</p>`;
}
function locSummary(l) {
  const a = { start: 'startet', none: '' }[l.enter.act], b = { stop: 'stoppt', none: '' }[l.leave.act];
  return `${l.r} m Umkreis${a || b ? ' · ' + [a && 'Ankommen ' + a, b && 'Gehen ' + b].filter(Boolean).join(', ') : ''}`;
}
function locForm(i, keep) {
  const l = keep ? locDraft : (locDraft = JSON.parse(JSON.stringify(i == null ? locNew() : data.settings.locs[i])));
  if (!keep) l._i = i ?? -1;
  i = l._i < 0 ? null : l._i;
  const sw = (id, on) => `<input id="${id}" type="checkbox" switch ${on ? 'checked' : ''}>`;
  const act = (k, opts) => `<select id="l${k}act">${Object.entries(opts).map(([v, t]) => `<option value="${esc(v)}" ${l[k].act === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  sheet(`<div class="sheet-head"><button class="pill sm back" aria-label="Zurück" onclick="backToTopic()">‹</button><button class="pill sm green" onclick="locSave()">Speichern</button></div>
  <h2>${i == null ? 'Neuer Ort' : 'Ort bearbeiten'}</h2>
  <div class="label">Name des Ortes</div>
  <div class="group"><label class="row"><input id="lname" style="max-width:none;flex:1" value="${esc(l.name)}" placeholder="z. B. Büro"></label></div>
  <div class="label">Ort</div>
  <div class="group"><button class="row" onclick="locPick()"><span id="lpos" class="${l.lat == null ? 'muted' : ''}" style="text-align:left">${l.lat == null ? 'Wähle einen Ort' : locPosText(l) + `<div class="muted small">Umkreis ${l.r} m</div>`}</span><span class="muted">›</span></button></div>
  ${typeof hasSlots === 'function' && hasSlots() ? `<div class="group"><label class="row"><span>Arbeitsplatz</span><select id="lslot">${['main', ...slotList().map(x => x.id)].map(id => `<option value="${esc(id)}" ${(l.slot || 'main') === id ? 'selected' : ''}>${esc(slotName(id))}</option>`).join('')}</select></label></div>` : ''}
  <div class="group"><label class="row"><span>Farbe</span><input id="lcolor" type="color" value="${esc(l.color)}" class="colorpick"></label></div>
  <div class="label">Standardort</div>
  <div class="group"><label class="row"><span>Als Standardort verwenden</span>${sw('ldef', l.def)}</label></div>
  <p class="hint">Zeiten, die du von Hand startest, werden diesem Ort zugeordnet.</p>
  <div class="label">Archiviert</div>
  <div class="group"><label class="row"><span>Ist archiviert</span>${sw('larch', l.arch)}</label></div>
  <div class="label">Minimale Timerlänge</div>
  <div class="group"><label class="row"><span>Timerlänge in Minuten</span><input id="lmin" class="short" type="number" inputmode="numeric" min="0" placeholder="0" value="${esc(l.minLen || '')}"></label></div>
  <p class="hint">Bei z. B. 5 werden automatische Zeiteinträge, die kürzer als 5 Minuten sind, gelöscht.</p>
  <div class="label">Aktion beim Ankommen</div>
  <div class="group">
    <label class="row"><span>Aktion</span>${act('enter', { start: 'Zeiteintrag starten', none: 'Nichts tun' })}</label>
    <label class="row"><span>Auch an arbeitsfreien Tagen</span>${sw('lenteroff', l.enter.off)}</label>
    <label class="row"><span>Zeitversatz in Minuten</span><input id="lentershift" class="short" inputmode="numeric" placeholder="0" value="${esc(l.enter.shift || '')}"></label>
  </div>
  <p class="hint">Bei 5 wird die Zeit um fünf Minuten nach vorne gesetzt, bei -5 um fünf Minuten zurück. Praktisch, wenn du die App erst etwas später öffnest.</p>
  <div class="label">Aktion beim Verlassen</div>
  <div class="group">
    <label class="row"><span>Aktion</span>${act('leave', { stop: 'Zeiteintrag stoppen', none: 'Nichts tun' })}</label>
    <label class="row"><span>Auch an arbeitsfreien Tagen</span>${sw('lleaveoff', l.leave.off)}</label>
    <label class="row"><span>Zeitversatz in Minuten</span><input id="lleaveshift" class="short" inputmode="numeric" placeholder="0" value="${esc(l.leave.shift || '')}"></label>
  </div>
  <p class="hint">Bei -10 wird als Ende zehn Minuten vor dem Moment eingetragen, in dem die App merkt, dass du weg bist.</p>
  <div class="label">Erlaubter Zeitraum</div>
  <div class="group">
    <label class="row"><span>Prüft ab Uhrzeit</span><input id="lfrom" type="time" value="${esc(l.from)}"></label>
    <label class="row"><span>Prüft bis Uhrzeit</span><input id="lto" type="time" value="${esc(l.to)}"></label>
  </div>
  <p class="hint">Beide Aktionen werden nur ausgeführt, wenn die Zeit in diesem Zeitraum liegt.</p>
  ${i == null ? '' : `<button class="big redbtn" onclick="locDel(${i})">Löschen</button>`}`);
}
function locPosText(l) { return l.lat == null ? 'Noch kein Ort gewählt' : esc(l.addr || `${l.lat.toFixed(5)}, ${l.lng.toFixed(5)}`); }
// Formularwerte in den Entwurf übernehmen (vor dem Wechsel in die Ortswahl und beim Speichern)
function locCollect() {
  const l = locDraft;
  Object.assign(l, { name: $('#lname').value.trim(), color: $('#lcolor').value, def: $('#ldef').checked, arch: $('#larch').checked,
    minLen: Math.max(0, Math.round(num($('#lmin').value))), from: $('#lfrom').value || '00:00', to: $('#lto').value || '23:59' });
  if ($('#lslot')) l.slot = $('#lslot').value;
  l.enter = { act: $('#lenteract').value, off: $('#lenteroff').checked, shift: Math.round(num($('#lentershift').value)) };
  l.leave = { act: $('#lleaveact').value, off: $('#lleaveoff').checked, shift: Math.round(num($('#lleaveshift').value)) };
}
function locSave() {
  if (supportReadOnly()) return;
  const l = locDraft, i = l._i;
  locCollect();
  if (!l.name) return alert('Bitte einen Namen für den Ort eintragen.');
  if (l.lat == null) return alert('Bitte den Ort festlegen: aktuellen Standort übernehmen oder Adresse suchen.');
  delete l._i;
  const L = data.settings.locs ||= [];
  if (l.def) L.forEach(x => { x.def = false; });
  if (i < 0) L.push(l); else L[i] = l;
  save(); locDraft = null; backToTopic();
  if (l.enter.act !== 'none' || l.leave.act !== 'none') locAsk(() => locCheck(true));
}
function locDel(i) {
  if (supportReadOnly()) return;
  if (!confirm('Diesen Ort löschen?')) return;
  data.settings.locs.splice(i, 1); save(); backToTopic();
}

// ----- Erlaubnis für den Standort -----
// Erst unsere Erklärung, dann fragt das iPhone selbst („… möchte deinen Standort verwenden“).
async function locPerm() { try { return (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (e) { return 'unknown'; } }
async function locAsk(then) {
  if (!navigator.geolocation) return alert('Dein Gerät gibt keinen Standort heraus.');
  const st = await locPerm();
  if (st === 'granted') return then();
  document.querySelector('.ask')?.remove();
  const d = document.createElement('div'); d.className = 'ask';
  d.innerHTML = st === 'denied'
    ? `<div class="askcard"><div class="askicon">📍</div><h3>Standort ist gesperrt</h3>
       <p>Du hast Dayliner den Standort nicht erlaubt. So schaltest du ihn frei:<br><b>Einstellungen → Datenschutz & Sicherheit → Ortungsdienste → Safari-Websites → „Beim Verwenden der App“</b><br>Danach die App einmal schließen und neu öffnen.</p>
       <button class="pill wide" onclick="this.closest('.ask').remove()">Verstanden</button></div>`
    : `<div class="askcard"><div class="askicon">📍</div><h3>Darf Dayliner deinen Standort verwenden?</h3>
       <p>Damit kann die Zeiterfassung starten, wenn du an deinem Arbeitsort ankommst, und stoppen, wenn du gehst. Dein Standort wird nur auf deinem Handy geprüft und nicht gespeichert, nur der Ort, den du festlegst.</p>
       <p class="muted small">Gleich fragt dein iPhone nach. Wähle dort „Erlauben“ bzw. „Beim Verwenden der App erlauben“.</p>
       <button class="big" id="askok">Weiter</button>
       <button class="pill wide" onclick="this.closest('.ask').remove()">Nicht jetzt</button></div>`;
  document.body.appendChild(d);
  const ok = d.querySelector('#askok');
  if (ok) ok.onclick = () => { d.remove(); then(); };
}
function locHere(cb) {
  locAsk(() => {
    toast('📍 Standort wird ermittelt …');
    navigator.geolocation.getCurrentPosition(p => cb(p.coords),
      e => e.code === 1 ? locAsk(() => {}) : alert('Standort nicht gefunden. Bitte nochmal versuchen, am besten draußen oder mit WLAN an.'),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}

// ----- „Wähle einen Ort“: Suche, aktueller Standort, Karte mit Umkreis -----
const LEAFLET = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
let locMap = null, locSat = true;
function locPick() { locCollect(); locPickView(); }
function locPickView(results) {
  const l = locDraft, has = l.lat != null;
  if (locMap) { locMap.remove(); locMap = null; }
  sheet(`<div class="sheet-head"><button class="pill sm back" onclick="locPickBack()" aria-label="Zurück">‹</button><h2 class="pick-title">Wähle einen Ort</h2>
      ${has ? `<span style="display:flex;gap:8px"><button class="pill sm red" onclick="locPickClear()" aria-label="Ort entfernen">🗑</button><button class="pill sm green" onclick="locPickSave()">Speichern</button></span>` : '<span></span>'}</div>
    <div class="locsearch"><input id="lq" placeholder="Suche einen Ort" enterkeyhint="search" onkeydown="event.key === 'Enter' && locFind()"><button class="pill sm sel" onclick="locFind()">Suche</button></div>
    <div id="lres">${(results || []).map((h, i) => `<button class="row card locres" onclick="locChoose(${i})"><span class="locpin">📍</span><span class="tt"><b>${esc(h.title)}</b><span class="muted small">${esc(h.sub)}</span></span></button>`).join('')}</div>
    ${has ? `<div class="mapwrap"><div id="lmap"></div><div class="mappin"></div></div>
      <div class="radrow"><input type="range" id="lrad" min="50" max="1000" step="25" value="${esc(l.r)}" oninput="locRadius(+this.value)"><span id="lradt">Radius ${l.r} m</span>
      <button class="pill sm" onclick="locLayer()" aria-label="Kartenart">🗺</button></div>
      <p class="hint">Verschiebe die Karte, bis der Punkt auf deinem Arbeitsort liegt. Der Kreis zeigt, ab wann du als „angekommen“ giltst.</p>`
    : `<button class="big locnow" onclick="locHere(c => { locDraft.lat = c.latitude; locDraft.lng = c.longitude; locDraft.addr = ''; locPickView(); })">Aktueller Standort</button>`}`);
  locPickResults = results || [];
  if (has) locMapInit();
}
let locPickResults = [];
async function locFind() {
  const q = $('#lq').value.trim(); if (!q) return;
  $('#lres').innerHTML = '<p class="hint center">Suche …</p>';
  try {
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=de,at,ch&q=' + encodeURIComponent(q), { headers: { 'Accept-Language': 'de' } });
    const hits = (await r.json()).map(h => {
      const a = h.address || {}, street = [a.road || a.pedestrian || a.hamlet, a.house_number].filter(Boolean).join(' ');
      return { lat: +h.lat, lng: +h.lon, title: street || h.name || h.display_name.split(',')[0], sub: [a.postcode, a.village || a.town || a.city || a.municipality].filter(Boolean).join(' ') || h.display_name.split(',').slice(1, 3).join(',') };
    });
    if (!hits.length) { $('#lres').innerHTML = '<p class="hint center">Nichts gefunden. Versuch es mit Straße, Hausnummer und Ort.</p>'; return; }
    const keep = $('#lq').value; locPickView(hits); $('#lq').value = keep;
  } catch (e) { $('#lres').innerHTML = '<p class="hint center">Suche fehlgeschlagen (Internet?).</p>'; }
}
function locChoose(i) { const h = locPickResults[i]; Object.assign(locDraft, { lat: h.lat, lng: h.lng, addr: [h.title, h.sub].filter(Boolean).join(', ') }); locPickView(); }
function locPickClear() { Object.assign(locDraft, { lat: null, lng: null, addr: '' }); locPickView(); }
function locPickBack() { if (locMap) { locMap.remove(); locMap = null; } locForm(null, true); }
function locPickSave() {
  if (locMap) { const c = locMap.getCenter(), moved = distM(c.lat, c.lng, locDraft.lat, locDraft.lng) > 5; locDraft.lat = c.lat; locDraft.lng = c.lng; if (moved) locDraft.addr = ''; }
  locPickBack();
}
async function locMapInit() {
  try {
    if (!window.L) {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = LEAFLET + 'leaflet.min.css'; document.head.appendChild(css);
      await loadScript(LEAFLET + 'leaflet.min.js');
    }
  } catch (e) { $('#lmap').innerHTML = '<p class="hint center" style="padding-top:40%">Karte konnte nicht geladen werden (Internet?).</p>'; return; }
  const el = $('#lmap'); if (!el) return;
  const l = locDraft, c = [l.lat, l.lng];
  locMap = L.map(el, { zoomControl: false, attributionControl: true }).setView(c, 17);
  locMap._tiles = locTiles().addTo(locMap);
  locMap._circle = L.circle(c, { radius: l.r, color: '#8cc63f', weight: 2, fillColor: '#8cc63f', fillOpacity: 0.35, interactive: false }).addTo(locMap);
  locMap.on('move', () => locMap._circle.setLatLng(locMap.getCenter()));
  locMap.fitBounds(locMap._circle.getBounds(), { padding: [30, 30] });
}
function locTiles() {
  return locSat
    ? L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Esri, Maxar' })
    : L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });
}
function locLayer() { if (!locMap) return; locSat = !locSat; locMap.removeLayer(locMap._tiles); locMap._tiles = locTiles().addTo(locMap); }
function locRadius(r) {
  locDraft.r = r; $('#lradt').textContent = `Radius ${r} m`;
  if (locMap) { locMap._circle.setRadius(r); }
}

// Automatik
const locStateKey = () => 'stempeluhr-locstate-' + (me?.uid || '');
function locState() { try { return JSON.parse(localStorage.getItem(locStateKey())) || {}; } catch (e) { return {}; } }
function locStateSave(s) { try { localStorage.setItem(locStateKey(), JSON.stringify(s)); } catch (e) { } }
const locActive = () => (data.settings.locs || []).filter(l => !l.arch && l.lat != null && (l.enter.act !== 'none' || l.leave.act !== 'none'));
function distM(a, b, c, d) {
  const R = 6371000, r = Math.PI / 180, x = (c - a) * r, y = (d - b) * r;
  const h = Math.sin(x / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(y / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
let locBusy = false;
async function locCheck(force) {
  if (locBusy || !me || viewing || ADMIN_APP || document.hidden || !own.ready || !navigator.geolocation || !locActive().length) return;
  if (!force && (await locPerm()) === 'prompt') return;   // ohne Erlaubnis nicht ungefragt nachfragen
  locBusy = true;
  navigator.geolocation.getCurrentPosition(p => { locBusy = false; locApply(p.coords); }, () => { locBusy = false; },
    { enableHighAccuracy: true, timeout: 20000, maximumAge: force ? 0 : 60000 });
}
function locApply(c) {
  if (c.accuracy > 300) return;   // zu ungenau, lieber nichts tun
  const st = locState();
  for (const l of locActive()) {
    const inside = distM(c.latitude, c.longitude, l.lat, l.lng) <= l.r + Math.min(c.accuracy, 50);
    const prev = st[l.id];
    st[l.id] = inside;
    if (inside && prev !== true) locEvent(l, 'enter');
    else if (!inside && prev === true) locEvent(l, 'leave');
  }
  locStateSave(st);
}
function locEvent(l, kind) {
  const a = l[kind]; if (!a || a.act === 'none') return;
  if (l.slot && typeof slots !== 'undefined' && (l.slot === 'main' || slots[l.slot]) && l.slot !== curSlot) useSlot(l.slot, true);
  const now = new Date(), hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
  const inWindow = l.from <= l.to ? hhmm >= l.from && hhmm <= l.to : hhmm >= l.from || hhmm <= l.to;
  if (!inWindow) return;
  const d = calc().day(today());
  if (!a.off && (!d.workday || (d.absence && d.absence.type !== 'reduzierung'))) return;
  const t = Date.now() + (a.shift || 0) * MIN, run = data.sessions.find(x => x.e == null);
  if (kind === 'enter' && a.act === 'start') {
    if (run) return;
    data.sessions.push({ s: Math.min(t, Date.now()), e: null, loc: l.id, auto: 1 });
    save(); render(); toast(`📍 ${l.name}: Zeiterfassung gestartet${a.shift ? ` (${a.shift > 0 ? '+' : ''}${a.shift} Min.)` : ''}`);
  }
  if (kind === 'leave' && a.act === 'stop') {
    if (!run) return;
    run.e = Math.max(run.s, Math.min(t, Date.now() + 0));
    if (l.minLen && run.auto && run.e - run.s < l.minLen * MIN) {
      data.sessions.splice(data.sessions.indexOf(run), 1);
      save(); render(); toast(`📍 ${l.name}: Eintrag unter ${l.minLen} Min. verworfen`);
    } else { save(); render(); toast(`📍 ${l.name}: Zeiterfassung gestoppt`); }
  }
}
// Android: Wellen-Effekt beim Antippen wie in Material Design
if (document.documentElement.classList.contains('android')) document.addEventListener('pointerdown', e => {
  const t = e.target.closest?.('.row,.pill,.big,.roundbtn,.sendbtn,.mact button');
  if (!t || t.disabled) return;
  const r = t.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, s = document.createElement('span');
  s.className = 'ripple';
  Object.assign(s.style, { width: d + 'px', height: d + 'px', left: e.clientX - r.left - d / 2 + 'px', top: e.clientY - r.top - d / 2 + 'px' });
  t.append(s); setTimeout(() => s.remove(), 500);
}, { passive: true });
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3700);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(locCheck, 800); });
setInterval(locCheck, 120000);

// ---------- Feedback (Lampe über der Menüleiste) ----------
// Jeder Nutzer hat einen Chat mit dem Entwickler: feedback/{uid} (Übersicht) und feedback/{uid}/msgs (Nachrichten).
// Der Entwickler sieht alle Chats im Admin-Bereich und kann antworten.
const FB_TYPES = { idee: ['💡', 'Idee'], fehler: ['🐞', 'Fehler'], beschwerde: ['😕', 'Beschwerde'], frage: ['❓', 'Frage'] };
let fbUnsub = null, fbThread = null, fbMsgs = [], fbType = 'idee', fbMeta = null, fbMetaUnsub = null, fbChatMeta = {}, fbReply = null, fbIsAdmin = false;
// Reaktionen wie bei WhatsApp: je Seite ein Emoji pro Nachricht, gespeichert im Chat-Datensatz unter re.<Nachricht>.<user|admin>
const FB_REACTS = ['👍', '❤️', '😂', '😮', '😢', '🙏', '💪'];
const FB_MORE = ['👍', '❤️', '😂', '😮', '😢', '🙏', '💪', '🔥', '🎉', '👏', '😍', '🥰', '😅', '🤣', '😊', '😎', '🤔', '🙈', '😬', '😡', '👎', '👌', '✌️', '🙌', '💯', '✅', '❌', '⭐', '🚀', '☕'];
const fbEmojiOk = e => typeof e === 'string' && e.length <= 8 && !/[\w<>&"']/.test(e);
const FB_ICON = {
  reply: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  del: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6"/>',
};
// Tipps beim ersten Öffnen des Chats (danach über das ? oben rechts)
const FB_FILES = true;   // Anhänge und Sprachnachrichten (R2-Speicher „dayliner-chat“ beim Push-Dienst); false blendet Plus und Mikro aus
const FB_TIPS = [
  ['💬 Schreib uns direkt', 'Wähle unten, ob es eine Idee, ein Fehler, eine Beschwerde oder eine Frage ist, und schreib los. Wir lesen alles und antworten hier im Chat.'],
  FB_FILES && ['📎 Fotos, Dateien und Sprache', 'Über das + links schickst du Fotos, Videos bis 60 Sekunden oder Dateien, bis zu 10 auf einmal. Mit dem Mikro rechts nimmst du eine Sprachnachricht auf.'],
  ['👆 Lange drücken zum Reagieren', 'Halte eine Nachricht gedrückt und tippe auf ein Emoji. Über das + findest du noch mehr. Nochmal antippen nimmt die Reaktion wieder weg.'],
  ['↩️ Auf eine Nachricht antworten', 'Im selben Menü tippst du auf Antworten. Der Anfang der Nachricht steht dann über deinem Text. Dort kannst du auch kopieren und eigene Nachrichten löschen.'],
  ['🔔 Antwort nicht verpassen', 'Haben wir geantwortet, zeigt die Lampe einen roten Punkt. Mit Benachrichtigungen bekommst du es zusätzlich aufs Handy.'],
];
for (let i = FB_TIPS.length; i--;) if (!FB_TIPS[i]) FB_TIPS.splice(i, 1);
let fbTipIdx = 0;
const fbTipsSeen = () => { try { return localStorage.getItem('chatTips') === '1'; } catch { return false; } };
// lock = erstes Öffnen: Schreiben und Reagieren erst nach den Tipps (Weiter bis zum Ende oder Überspringen)
function fbTips(show, lock) {
  const el = $('#fbtip'); if (!el) return;
  fbTipIdx = 0; el.hidden = !show;
  lock = !!(show && lock);
  $('#sheet').classList.toggle('fblock', lock);
  if ($('#fbtext')) $('#fbtext').disabled = lock;
  if (show) el.innerHTML = fbTipHtml();
}
function fbTipHtml() {
  const [t, x] = FB_TIPS[fbTipIdx], last = fbTipIdx === FB_TIPS.length - 1;
  return `<div><b>${t}</b> <span class="muted small">${fbTipIdx + 1}/${FB_TIPS.length}</span><div class="muted small">${x}</div></div>
    <div class="tipbtns"><button class="small muted" onclick="fbTipDone()">${last ? '' : 'Überspringen'}</button><button class="small" onclick="fbTipNext()">${last ? 'Verstanden' : 'Weiter'}</button></div>`;
}
function fbTipNext() { if (++fbTipIdx < FB_TIPS.length) $('#fbtip').innerHTML = fbTipHtml(); else fbTipDone(); }
function fbTipDone() {
  fbTips(false);
  try { localStorage.setItem('chatTips', '1'); } catch {}   // zusätzlich lokal: gilt auch bei mehreren Jobs und offline
  if (!data.settings.chatTips && !viewing) { data.settings.chatTips = true; save(); }
}
const fbIcon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${FB_ICON[k]}</svg>`;
const ms = t => t?.toMillis ? t.toMillis() : 0;
// Haken wie bei WhatsApp: 🕓 wird gesendet, ✓ gesendet, ✓✓ grau angekommen, ✓✓ blau gelesen
function fbTicks(m, admin) {
  if (m.pending || !m.at) return '<span class="ticks">🕓</span>';
  const side = admin ? 'User' : 'Admin', t = ms(m.at);
  const st = ms(fbChatMeta['read' + side]) >= t ? 'read' : ms(fbChatMeta['recv' + side]) >= t ? 'recv' : 'sent';
  const one = '<path d="M1.5 8.5 5 12l7.5-8"/>', two = '<path d="M1.5 8.5 5 12l7.5-8M8 11l1 1 7.5-8"/>';
  return `<svg class="ticks ${st}" viewBox="0 0 18 16" aria-label="${{ read: 'Gelesen', recv: 'Zugestellt', sent: 'Gesendet' }[st]}">${st === 'sent' ? one : two}</svg>`;
}
// Rote Markierung an der Lampe, wenn eine Antwort ungelesen ist
function feedbackWatch() {
  fbMetaUnsub?.(); fbMetaUnsub = null; fbMeta = null;
  if (!me) return feedbackBadge();
  fbMetaUnsub = ref('feedback/' + me.uid).onSnapshot(s => {
    fbMeta = s.exists ? s.data() : null; feedbackBadge();
    // Antwort ist auf diesem Gerät angekommen → zwei graue Haken beim Entwickler
    if (fbMeta?.unreadUser && !s.metadata.fromCache && !(ms(fbMeta.recvUser) >= ms(fbMeta.last))) ref('feedback/' + me.uid).set({ recvUser: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }).catch(() => {});
  }, () => {});
  if (pushOn()) enablePush(true);
}
function feedbackBadge() { const b = $('#fbbtn'); if (b) b.classList.toggle('unread', !!fbMeta?.unreadUser); }
function openFeedback(uid) {   // uid gesetzt = Entwickler öffnet den Chat eines Nutzers
  const admin = !!uid && isAdmin();
  fbThread = uid || me.uid; fbIsAdmin = admin;
  fbUnsub?.();
  fbMsgs = []; fbReply = null; fbAtt = [];
  sheet(`<div class="sheet-head"><button class="pill sm${admin ? ' back' : ''}" ${admin ? 'aria-label="Zurück"' : ''} onclick="closeFeedback(${admin})">${admin ? '‹' : 'Schließen'}</button><h2 class="pick-title">${admin ? esc(fbAdminName(uid)) : 'Feedback'}</h2><span style="width:60px;text-align:right">${admin ? '' : '<button class="pill sm" onclick="fbTips(true)" aria-label="Tipps zum Chat">?</button>'}</span></div>
    ${admin ? '' : pushAskHtml('Benachrichtigen, wenn wir antworten')}
    <div class="tip fbtip" id="fbtip" hidden></div>
    <div class="chat" id="chat"><p class="hint center">Lädt …</p></div>
    ${admin ? '' : `<div class="fbtypes">${Object.entries(FB_TYPES).map(([k, [i, l]]) => `<button class="pill sm ${fbType === k ? 'sel' : ''}" data-t="${k}" onclick="fbSetType('${k}')">${i} ${l}</button>`).join('')}</div>`}
    <div class="replybar" id="fbreply" hidden><div class="rq"></div><button class="pill sm" onclick="fbSetReply(null)" aria-label="Antwort verwerfen">✕</button></div>
    <div class="attachbar" id="fbatt" hidden></div>
    <div class="chatbar">${FB_FILES ? '' : '<!--'}<button class="roundbtn" onmousedown="event.preventDefault()" onclick="fbPlus(this)" aria-label="Foto, Video oder Datei anhängen"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button class="roundbtn" onclick="fbRecord()" aria-label="Sprachnachricht aufnehmen"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>${FB_FILES ? '' : '-->'}<textarea id="fbtext" name="nachricht" rows="1" autocomplete="off" placeholder="${admin ? 'Antwort …' : 'Schreib uns …'}" oninput="this.style.height='auto'; this.style.height=Math.min(this.scrollHeight,140)+'px'"></textarea>
      <button class="sendbtn" onmousedown="event.preventDefault()" ontouchend="event.preventDefault(); sendFeedback(${admin})" onclick="sendFeedback(${admin})" aria-label="Senden"><svg viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    <input type="file" id="fbcam" accept="image/*,video/*" capture="environment" hidden onchange="fbPick(this)">
    <input type="file" id="fbpics" accept="image/*,video/*" multiple hidden onchange="fbPick(this)">
    <input type="file" id="fbdocs" accept=".pdf,.txt,.csv,.doc,.docx,.xls,.xlsx,application/pdf" multiple hidden onchange="fbPick(this)">`);
  $('#sheet').classList.add('chatsheet');
  fbPress($('#chat'));
  const first = !admin && !viewing && !data.settings.chatTips && !fbTipsSeen();
  fbTips(first, first);
  const u1 = fb.db.collection(`feedback/${fbThread}/msgs`).orderBy('at').onSnapshot({ includeMetadataChanges: true }, q => {
    fbMsgs = q.docs.map(d => ({ id: d.id, pending: d.metadata.hasPendingWrites, ...d.data() }));
    fbRender(admin);
    // gelesen markieren (blaue Haken beim anderen), sobald eine Nachricht der Gegenseite neuer ist als unser Lesestand
    const side = admin ? 'Admin' : 'User', other = admin ? 'user' : 'admin';
    const newest = Math.max(0, ...fbMsgs.filter(m => m.from === other).map(m => ms(m.at)));
    if (newest && !(ms(fbChatMeta['read' + side]) >= newest)) ref('feedback/' + fbThread).set({ ['unread' + side]: false, ['read' + side]: firebase.firestore.FieldValue.serverTimestamp(), ['recv' + side]: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }).catch(() => {});
  }, e => { $('#chat').innerHTML = `<p class="hint center red">Feedback konnte nicht geladen werden: ${esc(e.message)}</p>`; });
  fbChatMeta = {};
  const u2 = ref('feedback/' + fbThread).onSnapshot(s => { fbChatMeta = s.data() || {}; fbRender(admin); }, () => {});
  fbUnsub = () => { u1(); u2(); };
}
function fbRender(admin) {
  const el = $('#chat'); if (!el) return;
  const vids = [...el.querySelectorAll('video.fbvideo')];   // laufende Videos über das Neuzeichnen retten
  const mine = m => admin ? m.from === 'admin' : m.from === 'user';
  el.innerHTML = (fbMsgs.length ? '' : `<div class="bubble them"><b>Hallo${admin ? '' : ' ' + esc((displayName() || '').split(' ')[0])}!</b> 👋<br>Hast du eine Idee für eine neue Funktion, stört dich etwas oder ist ein Fehler aufgetreten? Schreib es einfach hier rein. Wir lesen alles und antworten hier im Chat.</div>`)
    + fbMsgs.map(m => { const re = Object.values(fbChatMeta.re?.[m.id] || {}).filter(fbEmojiOk); return `<div class="bubble ${mine(m) ? 'me' : 'them'}${re.length ? ' hasre' : ''}" data-id="${esc(m.id)}">${m.reply?.text ? `<button class="quote q-${m.reply.from === 'admin' ? 'admin' : 'user'}" data-jump="${esc(m.reply.id)}"><b>${fbWho(m.reply.from)}</b><span>${esc(m.reply.text)}</span></button>` : ''}${m.type && FB_TYPES[m.type] ? `<span class="fbtag">${FB_TYPES[m.type].join(' ')}</span>` : ''}${fbFilesHtml(m)}${esc(m.text).replace(/\n/g, '<br>')}
      <span class="btime">${m.from === 'admin' && !admin ? 'Entwickler · ' : ''}${m.at?.toDate ? m.at.toDate().toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'jetzt'}${mine(m) ? fbTicks(m, admin) : ''}</span>${re.length ? `<span class="reacts">${re.join('')}</span>` : ''}</div>`; }).join('');
  for (const v of vids) el.querySelector(`.fbvid[data-k="${CSS.escape(v.dataset.k)}"]`)?.replaceWith(v);
  el.scrollTop = el.scrollHeight;
  fbHydrate();
}
const fbWho = from => (fbIsAdmin ? from === 'admin' : from === 'user') ? 'Du' : from === 'admin' ? 'Entwickler' : esc(fbAdminName(fbThread));
// Lange drücken (oder Rechtsklick) auf eine Nachricht: Reaktion, Antworten, Kopieren
function fbPress(chat) {
  let t, x = 0, y = 0;
  const stop = () => clearTimeout(t), bub = e => e.target.closest('.bubble[data-id]');
  chat.addEventListener('pointerdown', e => { const b = bub(e); stop(); if (!b) return; x = e.clientX; y = e.clientY; t = setTimeout(() => fbMenu(b), 450); });
  chat.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - x, e.clientY - y) > 10) stop(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave', 'scroll']) chat.addEventListener(ev, stop, { passive: true });
  chat.addEventListener('contextmenu', e => { const b = bub(e); if (b) { e.preventDefault(); stop(); fbMenu(b); } });
  chat.addEventListener('click', e => {
    const t = e.target, q = t.closest('[data-jump]'), img = t.closest('.fbimg'), vid = t.closest('.fbvid'), file = t.closest('.fbfile'), voice = t.closest('.voice');
    if (q) fbJump(q.dataset.jump); else if (img) fbView(img.dataset.k); else if (vid) fbVideo(vid); else if (file) fbOpenFile(file.dataset.k, file.dataset.n); else if (voice) fbVoice(voice, e);
  });
}
function fbMenu(b) {
  const m = fbMsgs.find(x => x.id === b.dataset.id);
  if (!m || m.pending || document.querySelector('.msgmenu-bg')) return;
  navigator.vibrate?.(10);
  const side = fbIsAdmin ? 'admin' : 'user', cur = fbChatMeta.re?.[m.id]?.[side], r = b.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'msgmenu-bg';
  // wie bei WhatsApp: Emojis über, Aktionen unter der Nachricht, auf der Seite der Nachricht; passt es nicht, rutscht alles zusammen ins Bild
  const own = b.classList.contains('me'), acts = [['reply', 'Antworten'], ...(m.text ? [['copy', 'Kopieren']] : []), ...(own ? [['del', 'Löschen']] : [])];
  const up = r.top - 64, down = r.bottom + 8 + acts.length * 52, dy = up < 12 ? 12 - up : down > innerHeight - 12 ? Math.max(12 - up, innerHeight - 12 - down) : 0;
  const x = own ? `right:${Math.round(Math.max(12, innerWidth - r.right))}px` : `left:${Math.round(Math.max(12, r.left))}px`;
  const emo = list => list.map(e => `<button class="${e === cur ? 'sel' : ''}" data-e="${e}" aria-label="Reagieren mit ${e}">${e}</button>`).join('');
  el.innerHTML = `<div class="msgmenu reactbar" style="top:${Math.round(up + dy)}px;${x}">${emo(FB_REACTS)}<button class="more" data-more aria-label="Mehr Emojis">+</button></div>
    <div class="msgmenu mact" style="top:${Math.round(r.bottom + 8 + dy)}px;${x}">${acts.map(([k, l]) => `<button class="${k === 'del' ? 'red' : ''}" data-a="${k}">${fbIcon(k)}${l}</button>`).join('')}</div>`;
  const c = b.cloneNode(true);
  c.classList.remove('held'); c.removeAttribute('data-id');
  Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + dy + 'px', width: r.width + 'px', margin: 0, maxWidth: 'none', pointerEvents: 'none' });
  el.append(c);
  el.onclick = e => {
    if (e.target.closest('[data-more]')) {   // große Auswahl: Nachricht und Menü weg, Leiste ganz ins Bild
      const bar = el.querySelector('.reactbar'); bar.classList.add('emall'); bar.innerHTML = emo(FB_MORE); c.hidden = true; el.querySelector('.mact').hidden = true;
      bar.style.top = Math.max(12, Math.min(parseFloat(bar.style.top), innerHeight - bar.offsetHeight - 12)) + 'px'; return;
    }
    if (e.target.closest('.reactbar.emall') && !e.target.closest('[data-e]')) return;
    const em = e.target.closest('[data-e]')?.dataset.e, a = e.target.closest('[data-a]')?.dataset.a;
    el.remove(); b.classList.remove('held');
    if (em) ref('feedback/' + fbThread).update({ [`re.${m.id}.${side}`]: em === cur ? firebase.firestore.FieldValue.delete() : em }).catch(err => alert('Reaktion fehlgeschlagen: ' + err.message));
    if (a === 'reply') fbSetReply(m);
    if (a === 'copy') navigator.clipboard?.writeText(m.text).then(() => toast('Kopiert'), () => {});
    if (a === 'del' && confirm('Nachricht löschen?')) ref(`feedback/${fbThread}/msgs/${m.id}`).delete()
      .then(() => (m.files || []).forEach(f => pushCall('/filedel', { key: f.k }).catch(() => {})))
      .catch(err => alert('Löschen fehlgeschlagen: ' + err.message));
  };
  document.body.append(el); b.classList.add('held');
}
function fbSetReply(m) {
  fbReply = m ? { id: m.id, text: fbLabel(m).replace(/\s+/g, ' ').slice(0, 100), from: m.from } : null;
  const box = $('#fbreply'); if (!box) return;
  box.hidden = !fbReply;
  if (fbReply) { box.querySelector('.rq').innerHTML = `<b>${fbWho(fbReply.from)}</b><span>${esc(fbReply.text)}</span>`; $('#fbtext').focus(); }
}
function fbJump(id) {
  const el = [...document.querySelectorAll('#chat .bubble[data-id]')].find(b => b.dataset.id === id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1200);
}
function fbSetType(k) { fbType = k; document.querySelectorAll('.fbtypes .pill').forEach(b => b.classList.toggle('sel', b.dataset.t === k)); }
async function sendFeedback(admin) {
  const ta = $('#fbtext'), text = ta.value.trim(), att = fbAtt;
  if ((!text && !att.length) || fbBusy) return;
  if (text.length > 4000) return alert('Bitte etwas kürzer fassen (max. 4000 Zeichen).');
  ta.value = ''; ta.style.height = 'auto'; ta.focus();   // Tastatur bleibt offen (touchend/mousedown oben verhindern das Wegnehmen des Fokus)
  const reply = fbReply;
  fbSetReply(null); fbAtt = []; fbAttRender();
  try { await fbPost(admin, text, att.length ? await fbUploadAll(att) : null, reply); }
  catch (e) { ta.value = text; fbAtt = att; fbAttRender(); if (reply) fbSetReply(reply); alert('Senden fehlgeschlagen: ' + e.message); }
}
async function fbPost(admin, text, files, reply) {
  const at = firebase.firestore.FieldValue.serverTimestamp(), extra = { ...(reply ? { reply } : {}), ...(files ? { files } : {}) }, label = fbLabel({ text, files });
  if (admin) {
    await fb.db.collection(`feedback/${fbThread}/msgs`).add({ text, from: 'admin', at, ...extra });
    await ref('feedback/' + fbThread).set({ last: at, lastText: label.slice(0, 120), unreadUser: true, unreadAdmin: false }, { merge: true });
    notifyPush({ to: fbThread, title: '💬 Antwort auf dein Feedback', body: label, url: './?fb=1' });
  } else {
    await fb.db.collection(`feedback/${me.uid}/msgs`).add({ text, from: 'user', type: fbType, at, ...extra, name: displayName() || '', ver: document.querySelector('script[src*="app.js"]')?.src.split('v=')[1] || '', device: navigator.userAgent.slice(0, 160) });
    await ref('feedback/' + me.uid).set({ name: displayName() || '', email: me.email || '', company: company?.name || '', last: at, lastText: label.slice(0, 120), lastType: fbType, unreadAdmin: true, unreadUser: false }, { merge: true });
    notifyPush({ to: 'admin', title: `${FB_TYPES[fbType][0]} ${displayName() || 'Nutzer'}${company?.name ? ' · ' + company.name : ''}`, body: label, url: './admin/?fb=' + me.uid });
  }
}

// ---------- Anhänge im Feedback-Chat: Fotos, Videos, Dateien, Sprachnachrichten ----------
// Gespeichert in Cloudflare R2 über den Push-Dienst (/upload, /file, /filedel). Nur die beiden Chat-Seiten kommen an die Dateien.
const FB_MAX_FILES = 10, FB_VIDEO_SEC = 60, FB_VOICE_SEC = 300;
const FB_LIMIT = { image: 5e6, audio: 10e6, video: 95e6, file: 15e6 };   // wie push/files.mjs
let fbAtt = [], fbBusy = false;
const fbDone = new Map(), fbLoading = new Map();   // geladene Dateien als blob:-Adresse
const fbKind = t => /^image\//.test(t) ? 'image' : /^video\//.test(t) ? 'video' : /^audio\//.test(t) ? 'audio' : 'file';
const fbSize = n => n >= 1e6 ? (n / 1e6).toLocaleString('de-DE', { maximumFractionDigits: 1 }) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' KB';
const fbDur = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const fbLabel = m => m.text || (m.files?.length ? { image: '📷 Foto', video: '🎬 Video', audio: '🎤 Sprachnachricht', file: '📄 Datei' }[fbKind(m.files[0].t || '')] : '');
const fbToken = async () => 'Bearer ' + await me.getIdToken();

function fbPlus(btn) {
  if (document.querySelector('.msgmenu-bg')) return;
  const r = btn.getBoundingClientRect(), el = document.createElement('div');
  el.className = 'msgmenu-bg';
  el.innerHTML = `<div class="msgmenu mact" style="left:${Math.round(r.left)}px;bottom:${Math.round(innerHeight - r.top + 8)}px">
    <button data-p="fbcam"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>Kamera</button>
    <button data-p="fbpics"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m3 18 5-5 4 4 3-3 6 6"/></svg>Fotos & Videos</button>
    <button data-p="fbdocs"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg>Datei</button></div>`;
  el.onclick = e => { const p = e.target.closest('[data-p]')?.dataset.p; el.remove(); if (p) $('#' + p).click(); };
  document.body.append(el);
}
async function fbPick(input) {
  const list = [...input.files]; input.value = '';
  for (const f of list) {
    if (fbAtt.length >= FB_MAX_FILES) { toast(`Höchstens ${FB_MAX_FILES} Anhänge auf einmal.`); break; }
    const kind = fbKind(f.type || ''), name = (f.name || 'Datei').slice(0, 120);
    try {
      if (kind === 'image') { const s = await fbShrink(f), type = s.blob.type || f.type; fbAtt.push({ kind, blob: s.blob, type, name: type === 'image/jpeg' ? name.replace(/.w+$/, '') + '.jpg' : name, size: s.blob.size, w: s.w, h: s.h, url: URL.createObjectURL(s.blob) }); }
      else if (kind === 'video') {
        const d = await fbVideoLen(f);
        if (!(d <= FB_VIDEO_SEC + 0.5)) { toast(`Videos dürfen höchstens ${FB_VIDEO_SEC} Sekunden lang sein.`); continue; }
        if (f.size > FB_LIMIT.video) { toast(`Das Video ist zu groß (höchstens ${FB_LIMIT.video / 1e6} MB).`); continue; }
        fbAtt.push({ kind, blob: f, type: f.type, name, size: f.size, d });
      } else {
        if (f.size > FB_LIMIT.file) { toast(`${name} ist zu groß (höchstens ${FB_LIMIT.file / 1e6} MB).`); continue; }
        fbAtt.push({ kind: 'file', blob: f, type: f.type || 'application/octet-stream', name, size: f.size });
      }
    } catch { toast(`${name} konnte nicht gelesen werden.`); }
  }
  fbAttRender();
}
// Fotos verkleinern: lange Seite höchstens 1600 px, JPEG 75 %. So bleibt Text auf Screenshots lesbar, ein Foto hat meist 150 bis 400 KB.
async function fbShrink(file) {
  const src = await createImageBitmap(file).catch(() => null) || await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  const w0 = src.width, h0 = src.height;
  if (file.type === 'image/gif' && file.size <= FB_LIMIT.image) return { blob: file, w: w0, h: h0 };   // GIF bleibt animiert
  const f = Math.min(1, 1600 / Math.max(w0, h0)), w = Math.round(w0 * f), h = Math.round(h0 * f);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(src, 0, 0, w, h);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.75));
  if (!blob) throw new Error('Bild');
  return f === 1 && file.size < blob.size && /^image\/(jpeg|png|webp)$/.test(file.type) ? { blob: file, w: w0, h: h0 } : { blob, w, h };
}
const fbVideoLen = file => new Promise(ok => {
  const v = document.createElement('video'), u = URL.createObjectURL(file);
  v.preload = 'metadata'; v.muted = true;
  const done = () => { ok(v.duration); URL.revokeObjectURL(u); };
  // manche Aufnahmen (WebM) melden die Länge erst nach einem Sprung ans Ende
  v.onloadedmetadata = () => { if (isFinite(v.duration)) return done(); v.ondurationchange = () => isFinite(v.duration) && done(); v.currentTime = 1e9; };
  v.onerror = () => { ok(NaN); URL.revokeObjectURL(u); };
  v.src = u;
});
function fbAttRender(msg) {
  const el = $('#fbatt'); if (!el) return;
  el.hidden = !fbAtt.length && !msg;
  el.innerHTML = msg ? `<span class="muted small">${msg}</span>` : fbAtt.map((a, i) => `<div class="att">${a.url ? `<img src="${a.url}" alt="">` : `<span class="ai">${a.kind === 'video' ? '🎬' : '📄'}</span><span>${a.kind === 'video' ? fbDur(a.d) : esc(a.name)}</span>`}<button class="ax" onclick="fbAttDel(${i})" aria-label="Anhang entfernen">✕</button></div>`).join('');
}
function fbAttDel(i) { const a = fbAtt.splice(i, 1)[0]; if (a?.url) URL.revokeObjectURL(a.url); fbAttRender(); }
async function fbUpload(blob, type, name) {
  const r = await fetch(`${PUSH_URL}/upload?thread=${encodeURIComponent(fbThread)}`, { method: 'POST', headers: { Authorization: await fbToken(), 'Content-Type': type, 'X-Name': encodeURIComponent(name || '') }, body: blob });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Hochladen fehlgeschlagen');
  return j.key;
}
// shortcut: bricht das Hochladen mittendrin ab, bleiben die schon hochgeladenen Dateien liegen; bei Speicherknappheit aufräumen
async function fbUploadAll(att) {
  fbBusy = true;
  try {
    const out = [];
    for (const [i, a] of att.entries()) {
      fbAttRender(`⏳ Wird hochgeladen ${i + 1} von ${att.length} …`);
      const k = await fbUpload(a.blob, a.type, a.name);
      if (a.url) fbDone.set(k, a.url);   // eigenes Foto sofort zeigen, ohne es neu zu laden
      out.push({ k, t: a.type, n: a.name, s: a.size, ...(a.w ? { w: a.w, h: a.h } : {}), ...(a.d ? { d: Math.round(a.d) } : {}) });
    }
    return out;
  } finally { fbBusy = false; fbAttRender(); }
}
function fbLoad(k) {
  if (fbDone.has(k)) return Promise.resolve(fbDone.get(k));
  if (!fbLoading.has(k)) fbLoading.set(k, (async () => {
    const r = await fetch(PUSH_URL + '/file', { method: 'POST', headers: { Authorization: await fbToken(), 'Content-Type': 'application/json' }, body: JSON.stringify({ key: k }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Datei nicht gefunden');
    const u = URL.createObjectURL(await r.blob()); fbDone.set(k, u); return u;
  })().finally(() => fbLoading.delete(k)));
  return fbLoading.get(k);
}
function fbFilesHtml(m) {
  const fs = (m.files || []).filter(f => typeof f?.k === 'string'), imgs = fs.filter(f => fbKind(f.t) === 'image');
  if (!fs.length) return '';
  const ratio = f => +f.w > 0 && +f.h > 0 ? `${+f.w} / ${+f.h}` : '1';
  return (imgs.length ? `<div class="fbimgs${imgs.length > 1 ? ' grid' : ''}">${imgs.map(f => `<button class="fbimg" data-k="${esc(f.k)}" style="aspect-ratio:${ratio(f)}" aria-label="Foto öffnen">${fbDone.has(f.k) ? `<img src="${fbDone.get(f.k)}" alt="">` : ''}</button>`).join('')}</div>` : '')
    + fs.filter(f => fbKind(f.t) !== 'image').map(f => {
      const k = fbKind(f.t);
      if (k === 'audio') return `<div class="voice" data-k="${esc(f.k)}" data-d="${+f.d || 0}"><button class="vplay" aria-label="Abspielen"><svg class="ip" viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg><svg class="ipa" viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><div class="vbar"><div class="vfill"></div></div><span class="vtime">${fbDur(+f.d || 0)}</span><button class="vspeed">${fbSpeedLabel()}</button></div>`;
      if (k === 'video') return `<button class="fbvid" data-k="${esc(f.k)}"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg><span class="small">${+f.d ? fbDur(+f.d) : 'Video'}</span></button>`;
      return `<button class="fbfile" data-k="${esc(f.k)}" data-n="${esc(f.n || 'Datei')}"><span class="fi">📄</span><span><b>${esc(f.n || 'Datei')}</b><span class="muted small">${fbSize(+f.s || 0)}</span></span></button>`;
    }).join('');
}
// Fotos und Sprachnachrichten im Hintergrund laden (Sprachnachrichten vorab, damit Abspielen auf dem iPhone sofort klappt)
function fbHydrate() {
  document.querySelectorAll('#chat .fbimg:not(:has(img)), #chat .voice').forEach(el => {
    const k = el.dataset.k;
    fbLoad(k).then(u => { if (el.classList.contains('fbimg') && el.isConnected && !el.querySelector('img')) el.innerHTML = `<img src="${u}" alt="">`; }).catch(() => el.classList.add('missing'));
  });
  fbVoicePaint();
}
function fbView(k) {
  fbLoad(k).then(u => {
    const v = document.createElement('div');
    v.className = 'fbviewer'; v.innerHTML = `<img src="${u}" alt="Foto"><button class="pill sm" aria-label="Schließen">✕</button>`;
    v.onclick = () => v.remove(); document.body.append(v);
  }).catch(e => alert(e.message));
}
function fbVideo(btn) {
  if (btn.classList.contains('loading')) return;
  btn.classList.add('loading');
  fbLoad(btn.dataset.k).then(u => {
    const v = document.createElement('video');
    Object.assign(v, { src: u, controls: true, playsInline: true, autoplay: true, className: 'fbvideo' }); v.dataset.k = btn.dataset.k;
    btn.replaceWith(v);
  }).catch(e => { btn.classList.remove('loading'); alert(e.message); });
}
function fbOpenFile(k, n) {
  fbLoad(k).then(u => { const a = document.createElement('a'); a.href = u; a.download = n || 'Datei'; a.target = '_blank'; a.rel = 'noopener'; a.click(); }).catch(e => alert(e.message));
}
// Sprachnachrichten abspielen wie bei WhatsApp: 1×, 1,5×, 2× (gilt für alle, bis man es wieder ändert)
let fbAudio = null, fbAudioK = null, fbSpeed = 1;
const fbSpeedLabel = () => String(fbSpeed).replace('.', ',') + '×';
function fbVoice(el, e) {
  const k = el.dataset.k;
  if (e.target.closest('.vspeed')) {
    fbSpeed = fbSpeed === 1 ? 1.5 : fbSpeed === 1.5 ? 2 : 1;
    if (fbAudio) fbAudio.playbackRate = fbSpeed;
    document.querySelectorAll('.vspeed').forEach(b => b.textContent = fbSpeedLabel());
    return;
  }
  const bar = e.target.closest('.vbar');
  if (bar && fbAudioK === k && fbAudio?.duration) { const r = bar.getBoundingClientRect(); fbAudio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * fbAudio.duration; return; }
  if (!e.target.closest('.vplay')) return;
  if (fbAudioK === k && fbAudio) { if (fbAudio.paused) fbAudio.play().catch(() => {}); else fbAudio.pause(); return; }
  fbAudio?.pause();
  const a = fbAudio = new Audio(); fbAudioK = k;
  a.ontimeupdate = a.onpause = a.onplay = a.onended = a.onloadedmetadata = fbVoicePaint;
  const go = u => { a.src = u; a.playbackRate = fbSpeed; a.preservesPitch = true; return a.play(); };
  if (fbDone.has(k)) go(fbDone.get(k)).catch(() => {});   // im selben Tipp starten, sonst blockt das iPhone
  else { el.classList.add('loading'); fbLoad(k).then(u => fbAudio === a && go(u)).catch(err => alert('Sprachnachricht konnte nicht geladen werden: ' + err.message)).finally(() => el.classList.remove('loading')); }
}
function fbVoicePaint() {
  document.querySelectorAll('#chat .voice').forEach(v => {
    const on = v.dataset.k === fbAudioK && fbAudio, dur = on && isFinite(fbAudio.duration) ? fbAudio.duration : 0;
    v.classList.toggle('playing', !!(on && !fbAudio.paused && !fbAudio.ended));
    v.querySelector('.vfill').style.width = (dur ? fbAudio.currentTime / dur * 100 : 0) + '%';
    v.querySelector('.vtime').textContent = fbDur(on && fbAudio.currentTime && !fbAudio.ended ? fbAudio.currentTime : dur || +v.dataset.d || 0);
  });
}
// Sprachnachricht aufnehmen: Mikro antippen, dann senden oder verwerfen (höchstens 5 Minuten)
let fbRec = null;
async function fbRecord() {
  if (fbRec || fbBusy) return;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return alert('Sprachnachrichten gehen auf diesem Gerät leider nicht.');
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { return alert('Bitte erlaube den Zugriff aufs Mikrofon. Auf dem iPhone: Einstellungen › Apps › Safari › Mikrofon.'); }
  const mime = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'].find(t => MediaRecorder.isTypeSupported?.(t));
  const rec = new MediaRecorder(stream, { ...(mime ? { mimeType: mime } : {}), audioBitsPerSecond: 32000 });   // 32 kbit/s: ca. 240 KB pro Minute
  const chunks = [], t0 = Date.now();
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  fbAudio?.pause();
  fbRec = { rec, stream, chunks, t0, timer: setInterval(() => {
    const s = (Date.now() - t0) / 1000; if ($('#rectime')) $('#rectime').textContent = fbDur(s);
    if (s >= FB_VOICE_SEC) fbRecStop(true);
  }, 250) };
  rec.start(1000);
  const bar = $('.chatbar'); bar.hidden = true;
  bar.insertAdjacentHTML('afterend', `<div class="recbar" id="recbar"><button class="roundbtn" onclick="fbRecStop(false)" aria-label="Aufnahme verwerfen"><svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg></button><span class="recdot"></span><span id="rectime">0:00</span><span class="muted small grow">Aufnahme läuft</span><button class="sendbtn" onclick="fbRecStop(true)" aria-label="Sprachnachricht senden"><svg viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`);
}
function fbRecStop(send) {
  const r = fbRec; if (!r) return;
  fbRec = null; clearInterval(r.timer);
  const d = (Date.now() - r.t0) / 1000;
  r.rec.onstop = async () => {
    r.stream.getTracks().forEach(t => t.stop());
    $('#recbar')?.remove(); if ($('.chatbar')) $('.chatbar').hidden = false;
    if (!send || d < 1 || !$('#chat')) return;
    const type = (r.rec.mimeType || r.chunks[0]?.type || 'audio/mp4').split(';')[0], blob = new Blob(r.chunks, { type }), reply = fbReply;
    fbSetReply(null);
    try { await fbPost(fbIsAdmin, '', await fbUploadAll([{ blob, type, name: 'Sprachnachricht', size: blob.size, d }]), reply); }
    catch (e) { if (reply) fbSetReply(reply); alert('Sprachnachricht konnte nicht gesendet werden: ' + e.message); }
  };
  r.rec.stop();
}
function closeFeedback(admin) {
  fbUnsub?.(); fbUnsub = null; document.querySelector('.msgmenu-bg')?.remove();
  fbRecStop(false); fbAudio?.pause(); fbAudio = null; fbAudioK = null;
  if (admin) { closeSheet(); render(); loadFeedbackAdmin(); if (tab === 'admin') openAdmin('fb'); } else closeSheet();
}
// Admin: Liste aller Chats
let fbAdmin = null;
const fbAdminName = uid => fbAdmin?.find(t => t.uid === uid)?.name || 'Nutzer';
async function loadFeedbackAdmin() {
  try {
    const q = await fb.db.collection('feedback').orderBy('last', 'desc').limit(200).get();
    fbAdmin = q.docs.map(d => ({ uid: d.id, ...d.data() }));
    // Neues Feedback ist beim Entwickler angekommen → zwei graue Haken beim Nutzer
    fbAdmin.filter(t => t.unreadAdmin && !(ms(t.recvAdmin) >= ms(t.last))).forEach(t => ref('feedback/' + t.uid).set({ recvAdmin: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true }).catch(() => {}));
  } catch (e) { fbAdmin = []; }
  if (tab === 'admin') { if ($('#fblist')) $('#fblist').innerHTML = feedbackAdminHtml(); else refresh(); }   // ohne offenes Fenster: Zähler auf der Seite auffrischen
}
function feedbackAdminHtml() {
  if (!fbAdmin) return '<p class="muted center">Lädt …</p>';
  if (!fbAdmin.length) return '<p class="muted center">Noch kein Feedback.</p>';
  return `<div class="group">${fbAdmin.map(t => `<button class="row" onclick="openFeedback(${jsArg(t.uid)})">
    <span style="text-align:left;min-width:0">${t.unreadAdmin ? '<span class="dotnew"></span>' : ''}<b>${esc(t.name || t.email || 'Nutzer')}</b>${t.company ? ` <span class="muted small">· ${esc(t.company)}</span>` : ''}
      <div class="muted small fbprev">${t.lastType && FB_TYPES[t.lastType] ? FB_TYPES[t.lastType][0] + ' ' : ''}${esc(t.lastText || '')}</div></span>
    <span class="muted small">${t.last?.toDate ? t.last.toDate().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) : ''} ›</span></button>`).join('')}</div>`;
}

// ---------- Push-Benachrichtigungen fürs Feedback ----------
// Der kleine Sende-Dienst läuft kostenlos bei Cloudflare (Ordner push/). Auf dem iPhone geht Push nur
// in der installierten App (ab iOS 16.4) und erst, nachdem man es einmal erlaubt hat.
// Lokal mit Emulator (?emu): Push- und Abo-Dienst aus „wrangler dev --var DEV:1“
const PUSH_URL = ['localhost', '127.0.0.1'].includes(location.hostname) && new URLSearchParams(location.search).has('emu') ? 'http://127.0.0.1:8787' : 'https://stempeluhr-push.stempeluhr.workers.dev';
const PUSH_KEY = 'BNpcEyUe7Er6neuGciiYsHfjoiTWUQwn1XN_kqsU_h2TTKTYjCe07CHvNBBRbWQDlZwtvh7dVrhBWNT2oOpY5yI';
const pushOk = () => 'PushManager' in window && 'serviceWorker' in navigator && 'Notification' in window;
const pushOn = () => pushOk() && Notification.permission === 'granted';
async function pushCall(path, body, keepalive = true) {   // keepalive erlaubt nur 64 KB, für PDFs false
  const ac = appCheckOn ? (await firebase.appCheck().getToken().catch(() => null))?.token : '';   // reicht der Push-Dienst an Firestore weiter
  const r = await fetch(PUSH_URL + path, { method: 'POST', keepalive, headers: { Authorization: 'Bearer ' + await me.getIdToken(), 'Content-Type': 'application/json', ...(ac ? { 'X-Firebase-AppCheck': ac } : {}) }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'Push-Dienst antwortet nicht');
  return r.json();
}
// Gerät anmelden. quiet = beim Start still auffrischen, ohne nachzufragen.
async function enablePush(quiet) {
  if (!pushOk() || !me) return;
  try {
    if (!quiet && await Notification.requestPermission() !== 'granted') return toast('Benachrichtigungen sind nicht erlaubt. Du kannst sie in den iPhone-Einstellungen unter Mitteilungen einschalten.');
    if (Notification.permission !== 'granted') return;
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription()
      || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(PUSH_KEY.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)) });
    await pushCall('/subscribe', { sub: sub.toJSON(), app: ADMIN_APP ? 'admin' : 'user' });
    if (!quiet) { toast('🔔 Benachrichtigungen sind an'); document.querySelectorAll('.pushask').forEach(e => e.remove()); }
  } catch (e) { if (!quiet) alert('Benachrichtigungen konnten nicht eingeschaltet werden: ' + e.message); }
}
const pushAskHtml = text => pushOk() && !pushOn() && isPro() ? `<button class="pill wide pushask" onclick="enablePush()">🔔 ${text}</button>` : '';
function notifyPush(body) { if (me) pushCall('/notify', body).catch(() => {}); }
// Tipp auf eine Benachrichtigung: Chat öffnen (?fb=1 im Nutzer-App, ?fb=<uid> in der Admin-App)
function openFromPush(url) {
  if (new URL(url, location.href).searchParams.has('slips')) return me && !ADMIN_APP && openSlips();
  if (new URL(url, location.href).searchParams.has('team')) { if (me && !ADMIN_APP) { closeSheet(); go('setup'); openTopic('team'); } return; }
  const fbp = new URL(url, location.href).searchParams.get('fb');
  if (!fbp || !me) return;
  if (ADMIN_APP) { if (isAdmin()) { closeSheet(); openFeedback(fbp); loadFeedbackAdmin(); } } else openFeedback();
}
navigator.serviceWorker?.addEventListener('message', e => { if (e.data?.open) openFromPush(e.data.open); });

// ---------- Erinnerung ans Stempeln ----------
// Der Push-Dienst prüft alle 5 Min.: morgens noch nicht eingestempelt bzw. abends noch eingestempelt → Nachricht.
// Er bekommt dafür nur die Uhrzeiten, die Arbeitstage der nächsten 6 Wochen und ob gerade gestempelt wird.
let remindSent = '';
function remindPayload() {
  const r = (mainData || data).settings.remind;
  if (!r?.on) return { on: false };
  const now = Date.now(), base = today(), ids = ['main', ...Object.keys(slots)];
  const cs = ids.map(id => makeCalc(slotData(id), now)), all = ids.flatMap(id => slotData(id).sessions);
  const days = Array.from({ length: 42 }, (_, i) => { const d = addDays(base, i); return cs.some(c => c.day(d).soll > 0) ? '1' : '0'; }).join('');
  const lastS = all.reduce((a, x) => Math.max(a, x.s), 0);
  const run = all.some(x => x.e == null && now - x.s < 16 * HOUR) || ids.some(id => pauseRun(slotData(id).sessions, now));
  return { on: true, start: r.start || '', end: r.end || '', tz: Intl.DateTimeFormat().resolvedOptions().timeZone, base, days, last: lastS ? ymd(new Date(lastS)) : '', run };
}
// Nach jedem Speichern und beim Start: nur senden, wenn sich etwas geändert hat
function syncRemind() {
  if (!me || viewing || ADMIN_APP || !(mainData || data).settings.remind) return;
  const p = JSON.stringify(remindPayload());
  if (p === remindSent) return;
  remindSent = p;
  pushCall('/remind', JSON.parse(p)).catch(() => { remindSent = ''; });
}
async function setRemind(k, v, el) {
  if (k === 'on' && v) {
    if (needPro()) { el.checked = false; return; }
    if (!pushOk()) { el.checked = false; return toast('Benachrichtigungen gehen nur in der installierten App: im Browser Teilen → „Zum Home-Bildschirm“.'); }
    await enablePush();
    if (!pushOn()) { el.checked = false; return; }
  }
  setS('remind', { on: false, start: '08:00', end: '17:00', ...data.settings.remind, [k]: v });
}
function remindHtml() {
  if (viewing || ADMIN_APP) return '';
  const r = { start: '08:00', end: '17:00', ...data.settings.remind };
  return `<div class="label">Erinnerung ans Stempeln</div>
  <div class="group">
    <label class="row"><span>Erinnern</span><input type="checkbox" ${r.on ? 'checked' : ''} onchange="setRemind('on', this.checked, this)"></label>
    <label class="row"><span>Noch nicht eingestempelt um</span><input type="time" value="${esc(r.start)}" onchange="setRemind('start', this.value)"></label>
    <label class="row"><span>Noch eingestempelt um</span><input type="time" value="${esc(r.end)}" onchange="setRemind('end', this.value)"></label>
  </div>
  <p class="hint">Du bekommst eine Mitteilung, wenn du an einem Arbeitstag bis zur ersten Uhrzeit nicht eingestempelt hast oder zur zweiten Uhrzeit noch eingestempelt bist. An freien Tagen, Feiertagen und im Urlaub kommt keine. Leeres Feld = diese Erinnerung aus. Gilt für alle Jobs.</p>`;
}

// ---------- Lohnabrechnung einlesen (Setup → Verdienst & Steuern) ----------
// Das PDF wird nur auf dem Gerät gelesen (pdf.js), nichts davon wird hochgeladen. Übernommen werden nur
// die Einstellungen (Steuerklasse, Freibeträge, Kasse, Gehalt), nicht das PDF selbst.
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/';
let slipFound = null;
// Textstücke einer PDF (pdf.js, lädt beim ersten Mal von cdnjs)
async function pdfItems(file) {
  const pdfjs = await import(PDFJS + 'pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise, items = [];
  for (let p = 1; p <= Math.min(doc.numPages, 4); p++)
    for (const it of (await (await doc.getPage(p)).getTextContent()).items) items.push({ s: it.str, x: it.transform[4], y: it.transform[5], w: it.width, p });
  return { items, bytes, pages: doc.numPages };
}
function pickPayslip() {
  if (supportReadOnly()) return;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf';
  inp.onchange = () => inp.files[0] && readPayslip(inp.files[0]);
  inp.click();
}
async function readPayslip(file) {
  try {
    toast('Abrechnung wird gelesen …');
    const { items } = await pdfItems(file);
    if (!items.some(i => i.s.trim())) return alert('In diesem PDF ist kein Text, vermutlich ein Foto oder Scan. Bitte die Original-PDF aus der Lohnsoftware nehmen.');
    slipFound = parsePayslip(items);
    if (!slipFound.stkl && !slipFound.brutto) return alert('In dieser Datei wurden keine Lohndaten erkannt. Ist das eine Lohnabrechnung als PDF?');
    showPayslip();
  } catch (e) { alert('Die Abrechnung konnte nicht gelesen werden: ' + e.message); }
}
function showPayslip() {
  const f = slipFound, st = data.settings, row = (l, v, old) => v === undefined ? '' : `<div class="row"><span>${l}${old !== undefined && old !== v ? `<div class="muted small">bisher ${old}</div>` : ''}</span><b>${v}</b></div>`;
  const yn = b => b ? 'Ja' : 'Nein';
  sheet(`<div class="sheet-head"><button class="pill sm red" onclick="backToTopic()">Abbrechen</button><button class="pill sm green" onclick="applyPayslip()">Übernehmen</button></div>
  <h2>Lohnabrechnung${f.period ? ' ' + esc(f.period) : ''}</h2>
  <p class="hint">Das hat die App in deiner Abrechnung gefunden. Mit „Übernehmen“ werden die Werte in deine Einstellungen eingetragen.</p>
  <div class="group">
    ${row('Arbeitgeber', f.firm && esc(f.firm))}
    ${row('Gehalt brutto / Monat', f.brutto != null ? eur(f.brutto) : undefined, (curJob() ? eur(curJob().brutto) : undefined))}
    ${row('Sachbezug steuerfrei', f.sach != null ? eur(f.sach) : undefined)}
    ${row('Beschäftigt seit', f.since && dmy(f.since))}
    ${row('Steuerklasse', f.stkl && ROMAN[f.stkl - 1], ROMAN[st.stkl - 1])}
    ${row('Kinderfreibeträge', f.zkf != null ? deNum(f.zkf) : undefined, deNum(st.zkf))}
    ${row('Kirchensteuer', f.kirche != null ? yn(f.kirche) : undefined, yn(st.kirche))}
    ${row('Pflegeversicherung', f.pv && PVOPT[f.pv], PVOPT[st.pv])}
    ${row('KV-Zusatzbeitrag', f.kvz != null ? deNum(f.kvz) + ' %' : undefined, deNum(st.kvz) + ' %')}
  </div>
  ${f.netto != null || f.auszahlung != null ? `<div class="group">${row('Netto laut Abrechnung', f.netto != null ? eur(f.netto) : undefined)}${row('Auszahlung', f.auszahlung != null ? eur(f.auszahlung) : undefined)}</div>
  <p class="hint">Einmalzahlungen wie Boni oder Prämien werden nicht übernommen, weil sie nicht jeden Monat kommen. Deshalb kann das Netto in der App davon abweichen.</p>` : ''}
  <p class="hint">Die PDF wird nur auf deinem Handy gelesen und nicht hochgeladen.</p>`);
}
// Job, zu dem die Abrechnung gehört: gleicher Arbeitgeber oder der einzige Hauptjob
function curJob() {
  const js = data.settings.jobs || [], f = slipFound || {};
  return js.find(j => f.firm && j.name && j.name.toLowerCase() === f.firm.toLowerCase()) || (js.filter(j => j.type !== 'mini').length === 1 ? js.find(j => j.type !== 'mini') : null);
}
function applyPayslip() {
  if (supportReadOnly()) return;
  const f = slipFound, st = data.settings;
  for (const k of ['stkl', 'zkf', 'kirche', 'pv', 'kvz']) if (f[k] !== undefined) st[k] = f[k];
  if (f.brutto) {
    const j = curJob();
    if (j) Object.assign(j, { brutto: f.brutto, ...(f.sach != null ? { sach: f.sach } : {}), ...(f.since ? { since: f.since } : {}), ...(!j.name && f.firm ? { name: f.firm } : {}) });
    else st.jobs.push({ name: f.firm || '', type: f.type || 'haupt', brutto: f.brutto, since: f.since || '', sach: f.sach || 0, cut: true, rvFrei: true });
  }
  save(); toast('✓ Werte aus der Lohnabrechnung übernommen');
  if (tab === 'pay' && currentTopic !== 'pay') { closeSheet(); render(); } else { render(); openTopic('pay'); }
}


// ---------- Lohnabrechnungen verteilen (Geschäftsführer) und ansehen (Mitarbeiter) ----------
// payslips/{uid}/docs/{ym-cid}: { cid, firm, ym, period, name, size, data (PDF als Base64), at, by, read }
// Der Geschäftsführer lädt die PDFs aus Lexware & Co. hoch, die App ordnet sie über Personalnummer oder Name zu.
let slipQueue = [];
const SLIP_MAX = 700 * 1024;
const normName = n => String(n || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').trim();
function slipMatch(f) {
  const ppl = teamPeople(), pnr = payCfg().pnr || {};
  const byNr = f.pnr && Object.entries(pnr).find(([u, n]) => n && String(n) === String(f.pnr) && ppl.some(p => p.uid === u));
  if (byNr) return byNr[0];
  const n = normName(f.employee); if (!n) return '';
  const hit = ppl.find(p => normName(p.name) === n) || ppl.find(p => { const a = normName(p.name).split(' '), b = n.split(' '); return a.at(-1) === b.at(-1) && a[0] === b[0]; });
  return hit?.uid || '';
}
function openSlipUpload() {
  if (!isOwner()) return;
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/pdf'; inp.multiple = true;
  inp.onchange = async () => {
    if (!inp.files.length) return;
    toast('Abrechnungen werden gelesen …');
    slipQueue = [];
    for (const file of inp.files) {
      try {
        const { items, bytes } = await pdfItems(file), f = parsePayslip(items);
        slipQueue.push({ file, bytes, f, uid: slipMatch(f), ym: f.ym || '', err: bytes.length > SLIP_MAX ? 'Datei zu groß (max. 700 KB)' : '' });
      } catch (e) { slipQueue.push({ file, f: {}, uid: '', ym: '', err: 'Keine lesbare PDF' }); }
    }
    renderSlipQueue();
  };
  inp.click();
}
function renderSlipQueue() {
  const ppl = teamPeople(), ok = slipQueue.filter(q => !q.err && q.uid && q.ym).length;
  sheet(`<div class="sheet-head"><button class="pill sm red" onclick="backToTopic()">Abbrechen</button><button class="pill sm green" onclick="sendSlips()" ${ok ? '' : 'disabled'}>Verteilen (${ok})</button></div>
  <h2>Lohnabrechnungen verteilen</h2>
  <p class="hint">Die App hat jede Abrechnung über Personalnummer oder Namen einem Mitarbeiter zugeordnet. Bitte kurz prüfen. Jeder Mitarbeiter sieht nur seine eigene und bekommt eine Benachrichtigung.</p>
  ${slipQueue.map((q, i) => `<div class="group">
    <div class="row"><span>📄 ${esc(q.file.name)}<div class="muted small">${q.f.employee ? esc(q.f.employee) : 'Name nicht erkannt'}${q.f.pnr ? ' · Personalnr. ' + esc(q.f.pnr) : ''}</div>${q.err ? `<div class="red small">${esc(q.err)}</div>` : ''}</span></div>
    ${q.err ? '' : `<label class="row"><span>Mitarbeiter</span><select onchange="slipQueue[${i}].uid = this.value; renderSlipQueue()"><option value="">– wählen –</option>${ppl.map(p => `<option value="${esc(p.uid)}" ${p.uid === q.uid ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label>
    <label class="row"><span>Monat</span><input type="month" value="${esc(q.ym)}" onchange="slipQueue[${i}].ym = this.value; renderSlipQueue()"></label>`}
  </div>`).join('')}
  <p class="hint">Tipp: In Lexware jede Abrechnung einzeln als PDF speichern. Eine Sammel-PDF mit allen Mitarbeitern kann die App noch nicht aufteilen.</p>`);
}
const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
async function sendSlips() {
  const todo = slipQueue.filter(q => !q.err && q.uid && q.ym);
  let n = 0;
  try {
    for (const q of todo) {
      const [y, m] = q.ym.split('-'), period = MONTHS[+m - 1] + ' ' + y;
      await ref(`payslips/${q.uid}/docs/${q.ym}-${company.id}`).set({ cid: company.id, firm: company.name, ym: q.ym, period, name: q.file.name, size: q.bytes.length, data: b64(q.bytes), at: firebase.firestore.FieldValue.serverTimestamp(), by: me.uid, read: false });
      if (q.uid !== me.uid) notifyPush({ kind: 'payslip', to: q.uid, body: period });
      n++;
    }
    toast(`✓ ${n} Abrechnung${n === 1 ? '' : 'en'} verteilt`); slipQueue = []; openTopic('team');
  } catch (e) { alert(`Nach ${n} von ${todo.length} abgebrochen: ${e.message}`); }
}
// Mitarbeiter: eigene Abrechnungen
let slipList = null;
async function openSlips() {
  const uid = actingUid();
  sheet(`<div class="sheet-head"><button class="pill sm back" aria-label="Zurück" onclick="${currentTopic ? 'backToTopic()' : 'closeSheet()'}">‹</button><h2 class="pick-title">Lohnabrechnungen</h2><span style="width:60px"></span></div><div id="slips"><p class="muted center">Lädt …</p></div>`);
  try {
    slipList = (await fb.db.collection(`payslips/${uid}/docs`).orderBy('ym', 'desc').get()).docs.map(d => ({ id: d.id, ...d.data() }));
    $('#slips').innerHTML = slipList.length ? `<div class="group">${slipList.map(d => `<button class="row" onclick="openSlip(${jsArg(d.id)})"><span style="text-align:left">${d.read ? '' : '<span class="dotnew"></span>'}<b>${esc(d.period)}</b><div class="muted small">${esc(d.firm || '')} · ${Math.round(d.size / 1024)} KB</div></span><span class="muted">Öffnen ›</span></button>`).join('')}</div>
      <p class="hint">Dein Arbeitgeber stellt die Abrechnungen hier bereit. Nur du siehst sie. Mit „Teilen“ kannst du sie in Dateien sichern oder weiterschicken.</p>`
      : '<p class="muted center">Noch keine Lohnabrechnungen. Sobald dein Arbeitgeber eine hochlädt, bekommst du eine Benachrichtigung.</p>';
  } catch (e) { $('#slips').innerHTML = `<p class="red center">Konnte nicht geladen werden: ${esc(e.message)}</p>`; }
}
function openSlip(id) {
  const d = slipList.find(x => x.id === id); if (!d) return;
  const bin = atob(d.data), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  deliver(new Blob([bytes], { type: 'application/pdf' }), `Lohnabrechnung ${d.period}.pdf`);
  if (!d.read && !asSelf()) { d.read = true; ref(`payslips/${actingUid()}/docs/${id}`).update({ read: true }).catch(() => {}); }
}

// ---------- Dayliner Pro ----------
// Testphase (Dominik, 20.11.2026): Die ersten 30 Konten sichern sich Pro kostenlos, bis Dayliner im App Store ist.
// Pro haben außerdem: Konten von vor dem Start der Aktion (zählen nicht mit), Mitglieder einer Firma (zahlt später der
// Arbeitgeber), wer ein Abo bezahlt (Stripe über den Push-Dienst, push/worker.js) und der Entwickler.
// Plätze: beta/info (Zähler) und betaSlots/{uid} (eigener Platz), abgesichert in firestore.rules.
const PRO_PLACES = 30;
const PRO_OLD = Date.parse('2026-11-19T00:00:00+01:00');   // die 5 Konten bis 17.11. behalten Pro
const PRO_PRICE = { monat: '2,99 €', jahr: '24,99 €' };   // muss zu den Preisen in Stripe passen (pro_monat, pro_jahr)
let proSlot, proCount = null;   // proSlot: undefined = lädt noch, null = kein Platz; proCount: vergebene Plätze
let proAbo = null;              // { aktiv, plan, bis, endet } vom Abo-Dienst, auf dem Gerät zwischengespeichert
const aboTest = new URLSearchParams(location.search).has('abotest');   // dayliner.de/?abotest zeigt die Abo-Knöpfe auch bei freien Plätzen (Kauf testen)
const aboOn = () => !!proAbo?.aktiv && proAbo.bis > Date.now() - 3 * 864e5;   // ohne Netz noch 3 Tage Kulanz
// Pro über die Firma: freigegebene Mitglieder und der Gründer, solange die Firma in der Testzeit ist oder das Firmen-Abo läuft
const proFirm = () => !!(cid && (membership?.status === 'active' || company?.owner === me?.uid) && firmOk(company?.id || cid));
const isPro = () => !!me && (isAdmin() || Date.parse(me.metadata.creationTime) < PRO_OLD || !!proSlot || proFirm() || aboOn());
const proFree = () => Math.max(0, PRO_PLACES - (proCount ?? 0));
// Pro-Funktion ohne Pro: stattdessen den Pro-Bildschirm zeigen (Platz sichern bzw. Hinweis aufs Abo)
const needPro = () => { if (isPro()) return false; openTopic('pro'); return true; };
// Offenes Pro-Fenster nur im Inhalt auffrischen (sonst gleitet es bei jedem neuen Zählerstand neu herein)
function proChanged() { if (!own.ready) return; const v = currentTopic === 'pro' && $('#sheet #proview'); if (v) v.outerHTML = proHtml(); else refresh(); }
async function claimPro(auto) {   // auto: von der App vergeben, ohne Fehlermeldung
  if (!me.emailVerified) { if (!auto) openTopic('pro'); return false; }
  const info = ref('beta/info');
  let n;
  try {
    await fb.db.runTransaction(async t => {
      const s = await t.get(info);
      n = (s.exists ? s.data().count : 0) + 1;
      if (n > PRO_PLACES) throw new Error('voll');
      t.set(info, { count: n });
      t.set(ref('betaSlots/' + me.uid), { n, at: firebase.firestore.FieldValue.serverTimestamp() });
    });
    toast(auto ? `Geschenkt: Platz ${n} von ${PRO_PLACES}. Pro ist kostenlos bis zum App-Launch.` : 'Dein Platz ist gesichert. Pro ist jetzt aktiv.');
    return true;
  } catch (e) {
    if (!auto) alert(e.message === 'voll' ? `Leider sind alle ${PRO_PLACES} Plätze vergeben.` : 'Das hat nicht geklappt. Prüf deine Internetverbindung und versuch es noch einmal.');
    return false;
  }
}
// ---------- Abo ----------
async function loadAbo() {
  const k = 'dayliner-abo-' + me.uid;
  try { proAbo = JSON.parse(localStorage.getItem(k)); } catch {}
  try { proAbo = await pushCall('/abo', {}); try { localStorage.setItem(k, JSON.stringify(proAbo)); } catch {} } catch {}
  proChanged();
}
// Nach dem Bezahlen: Status abfragen, bis Stripe das Abo meldet (höchstens 3 Minuten). Die Bezahlseite öffnet sich in der
// Home-Bildschirm-App in einem eigenen Fenster, Dayliner selbst bleibt dabei offen.
function watchAbo() {
  let n = 0; clearInterval(watchAbo.t);
  watchAbo.t = setInterval(async () => {
    await loadAbo();
    if (!aboOn() && ++n < 45) return;
    clearInterval(watchAbo.t);
    try { sessionStorage.removeItem('dayliner-abo-offen'); } catch {}
    if (aboOn()) toast('Danke! Dein Abo läuft, Pro ist aktiv.');
  }, 4000);
}
function startAbo() { loadAbo(); try { if (sessionStorage.getItem('dayliner-abo-offen')) watchAbo(); } catch {} }
async function buyPro(plan) {
  try {
    const { url } = await pushCall('/abo-kaufen', { plan });
    try { sessionStorage.setItem('dayliner-abo-offen', '1'); } catch {}
    watchAbo(); location.href = url;
  } catch (e) { alert('Die Bezahlseite lässt sich gerade nicht öffnen: ' + e.message); }
}
async function manageAbo() {
  try { location.href = (await pushCall('/abo-verwalten', {})).url; } catch (e) { alert('Das hat nicht geklappt: ' + e.message); }
}
// ---------- Firmen-Abo (Dominik, 25.11.2026) ----------
// 9,99 € im Monat inklusive Geschäftsführer plus 3,49 € je freigegebenem Mitarbeiter, die ersten 14 Tage kostenlos.
// Jährlich (Dominik, 26.11.2026): 99,99 € plus 34,99 € je Mitarbeiter.
// Der Push-Dienst (/firma) prüft Testzeit und Abo und gleicht dabei die Zahl der Mitarbeiter mit Stripe ab.
// Nach der Testzeit ohne Abo: kein Pro über die Firma, Geschäftsführer sehen nur noch sich selbst (teamPeople in cloud.js).
const FIRMA_PRICE = { monat: { grund: 9.99, ma: 3.49 }, jahr: { grund: 99.99, ma: 34.99 } };   // muss zu FIRMA_PREISE im Push-Dienst passen
const firmAbos = {};   // cid -> { aktiv, ok, test, bis, endet, plan, ma, chef } vom Push-Dienst, auf dem Gerät zwischengespeichert
const firmOk = id => { const a = firmAbos[id]; return !a || (a.aktiv && (!a.bis || a.bis > Date.now() - 3 * 864e5)) || a.test > Date.now(); };   // unbekannt = ja
const firmMa = () => members.filter(m => m.status === 'active').length;
const firmBetrag = (n, p) => FIRMA_PRICE[p].grund + n * FIRMA_PRICE[p].ma, firmSum = (n, p = 'monat') => eur(firmBetrag(n, p));
// Beim Laden der Firma und bei jeder Änderung der Mitarbeiterzahl (Freigeben, Entfernen, Austreten) neu fragen
async function loadFirm(id = company?.id) {
  if (!id || ADMIN_APP || !me) return;
  const key = id + ':' + (isOwner() ? firmMa() : '');
  if (loadFirm.key === key) return;
  loadFirm.key = key;
  const k = 'dayliner-firma-' + id;
  if (!firmAbos[id]) try { const c = JSON.parse(localStorage.getItem(k)); if (c) firmAbos[id] = c; } catch {}
  const was = firmOk(id);
  try { firmAbos[id] = await pushCall('/firma', { cid: id }); try { localStorage.setItem(k, JSON.stringify(firmAbos[id])); } catch {} }
  catch { loadFirm.key = ''; }
  if (isOwner() && firmOk(id) !== was) loadTeamStats();   // Team wieder sichtbar bzw. ausgeblendet
  refreshTeam(); proChanged();
}
function watchFirm(id) {   // nach dem Bezahlen fragen, bis Stripe das Abo meldet (höchstens 3 Minuten)
  let n = 0; clearInterval(watchFirm.t);
  watchFirm.t = setInterval(async () => {
    loadFirm.key = ''; await loadFirm(id);
    if (!firmAbos[id]?.aktiv && ++n < 45) return;
    clearInterval(watchFirm.t);
    if (firmAbos[id]?.aktiv) toast('Danke! Das Firmen-Abo läuft.');
  }, 4000);
}
async function buyFirm(plan) {
  try { const { url } = await pushCall('/firma-kaufen', { cid: company.id, plan }); watchFirm(company.id); location.href = url; }
  catch (e) { alert('Die Bezahlseite lässt sich gerade nicht öffnen: ' + e.message); }
}
async function manageFirm() {
  try { location.href = (await pushCall('/firma-verwalten', { cid: company.id })).url; } catch (e) { alert('Das hat nicht geklappt: ' + e.message); }
}
function firmAboHtml() {   // Setup → Team, nur Geschäftsführer
  const a = firmAbos[company.id], n = firmMa();
  if (!a) return '';
  if (a.aktiv) return `<div class="label">Firmen-Abo</div><div class="group">
    <div class="row"><span><b class="green">✓ Aktiv</b><div class="muted small">${n} Mitarbeiter · ${a.plan === 'jahr' ? firmSum(n, 'jahr') + ' im Jahr' : firmSum(n) + ' im Monat'}${a.endet ? ' · endet am ' + dmy(ymd(new Date(a.bis))) : ''}</div></span></div>
    <button class="row" onclick="manageFirm()"><span>Abo verwalten<div class="muted small">Rechnungen, Zahlungsart, Rechnungsadresse, kündigen</div></span><span class="muted">›</span></button></div>`;
  const tage = Math.ceil((a.test - Date.now()) / 864e5), m = FIRMA_PRICE.monat, j = FIRMA_PRICE.jahr;
  const spar = Math.round((1 - firmBetrag(n, 'jahr') / (12 * firmBetrag(n, 'monat'))) * 100);
  return `<div class="label">Firmen-Abo</div><div class="card">
    <p style="margin:0 0 8px">${tage > 0 ? `<b>Testzeit: noch ${tage} Tag${tage === 1 ? '' : 'e'} kostenlos.</b>${tage > 2 ? ' Schließt du schon jetzt ab, bleibt der Rest der Testzeit kostenlos.' : ''}`
      : '<b class="red">Die Testzeit ist abgelaufen.</b> Schließ das Firmen-Abo ab, damit du die Zeiten deiner Mitarbeiter wieder siehst und alle Pro behalten.'}</p>
    <p class="muted small" style="margin:0 0 12px">${eur(m.grund)} im Monat oder ${eur(j.grund)} im Jahr inklusive dir als Geschäftsführer, dazu ${eur(m.ma)} bzw. ${eur(j.ma)} je Mitarbeiter. Bei ${n} Mitarbeiter${n === 1 ? '' : 'n'} sind das <b>${firmSum(n)} im Monat</b> oder <b>${firmSum(n, 'jahr')} im Jahr</b>. Deine Mitarbeiter haben damit Pro. Rechnung auf deine Firma, auf Wunsch mit USt-IdNr.</p>
    <button class="big" onclick="buyFirm('monat')">Monatlich · ${firmSum(n)}</button>
    <button class="pill wide" style="margin-top:8px" onclick="buyFirm('jahr')">Jährlich · ${firmSum(n, 'jahr')} <span class="green">· ${spar} % gespart</span></button></div>`;
}
const cancelBtn = () => `<a class="pill wide" href="${WEB}kuendigen.html" target="_blank" rel="noopener">Verträge hier kündigen</a>`;

// Konten ohne Pro bekommen nach der Einrichtung automatisch den nächsten freien Gratis-Platz (Dominik, 25.11.2026),
// danach einmal das Pro-Fenster (je Konto und Gerät). Nicht bei Firmen-Mitgliedern oder offenem Beitritt, die bekommen
// Pro über die Firma. Klappt es nicht (Netz, voll), erst beim nächsten Start wieder.
function maybeProOffer() {
  if (ADMIN_APP || viewing || !me || !own.ready || cid || own.shared?.cid || joinCode || proSlot === undefined || proCount == null
    || isPro() || !proFree() || data.settings.onboarded === false || !$('#sheet').hidden || maybeProOffer.busy) return;
  if (!me.emailVerified) { verifyRecheck(); return; }
  maybeProOffer.busy = true;
  claimPro(true).then(ok => {
    if (!ok) return;
    const k = 'dayliner-pro-angebot-' + me.uid;
    try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch { return; }
    if ($('#sheet').hidden) openTopic('pro');
  });
}
const proBadge = () => isPro() ? '<span class="badge-pro">PRO</span>' : '';
// E-Mail-Bestätigung (Pflicht für Gratis-Plätze und neue Firmen, gegen massenhaft angelegte Konten)
async function sendVerify() {
  try { await me.sendEmailVerification(); toast('📧 Bestätigungs-Mail ist unterwegs. Danach „Ich habe bestätigt“ tippen.'); }
  catch (e) { alert(e.code === 'auth/too-many-requests' ? 'Die letzte Mail ist gerade erst rausgegangen. Bitte warte ein paar Minuten.' : 'Das hat nicht geklappt: ' + e.message); }
}
async function checkVerify() {
  await me.reload().catch(() => {});
  if (!me.emailVerified) return alert('Noch nicht bestätigt. Tippe in der Mail auf den Link und versuch es dann noch einmal.');
  await me.getIdToken(true);   // neues Token mit email_verified, sonst lehnen die Regeln ab
  if (await claimPro()) openTopic('pro'); else render();
}
// Kommt man aus dem Mail-Programm zurück, höchstens einmal pro Minute nachsehen, ob bestätigt wurde
function verifyRecheck() {
  if (verifyRecheck.at > Date.now() - 60000) return;
  verifyRecheck.at = Date.now();
  me.reload().then(async () => { if (me.emailVerified) { await me.getIdToken(true); refresh(); } }).catch(() => {});
}

// ---------- Monatsnachweis per E-Mail (Pro) ----------
// Persönliche Einstellung settings.monthMail = { [Arbeitsplatz]: { to, day, start, sent } } (privat). day = Versandtag 1 bis 28:
// Am Versandtag ist der Zeitraum vom day. des Vormonats bis zum Tag davor fällig (day 1 = Kalendermonat), genauso rechnet der
// Push-Dienst (mmPeriod in push/remind.mjs). start/sent = Enddatum des zuletzt erledigten Zeitraums. Verschickt wird beim
// ersten Öffnen ab dem Versandtag; der Dienst schickt den PDF per E-Mail und sperrt Doppelte.
function mmPeriod(day, t = today()) {   // zuletzt fälliger Zeitraum { von, bis }
  const d = parseYmd(t), y = d.getFullYear(), bm = d.getDate() >= day ? d.getMonth() : d.getMonth() - 1;   // Monat des letzten Versandtags
  return { von: ymd(new Date(y, bm - 1, day)), bis: ymd(new Date(y, bm, day - 1)) };
}
const mmLast = e => [e.sent || '', e.start || ''].sort().at(-1);
const mmLabel = (von, bis) => von.endsWith('-01') && addDays(bis, 1).endsWith('-01') ? `${MONTHS[+von.slice(5, 7) - 1]} ${von.slice(0, 4)}` : `${dmy(von)} bis ${dmy(bis)}`;
// Nächster Nachweis { von, bis, am }: lückenlos ab dem letzten, am = Versandtag
function mmNext(e) {
  const p = mmPeriod(e.day), last = mmLast(e), from = x => last && addDays(last, 1) > x ? addDays(last, 1) : x;
  if (last < p.bis) return { von: from(p.von), bis: p.bis, am: addDays(p.bis, 1) };
  const b = parseYmd(addDays(p.bis, 1)), am = ymd(new Date(b.getFullYear(), b.getMonth() + 1, e.day));
  return { von: from(addDays(p.bis, 1)), bis: addDays(am, -1), am };
}
const mmPlaces = () => ['main', ...(hasSlots() ? slotList().map(s => s.id) : [])];
function monthMailHtml() {
  if (viewing) return '';
  const all = data.settings.monthMail || {}, head = `<div class="label">Monatsnachweis per E-Mail ${proBadge()}</div>`;
  if (!isPro()) return head + `<p class="hint">Mit Dayliner Pro geht dein PDF-Nachweis jeden Monat automatisch per E-Mail an deinen Chef, dein Lohnbüro oder deinen Steuerberater.</p>
    <button class="pill wide" onclick="openTopic('pro')">Dayliner Pro ansehen ›</button>`;
  const days = sel => Array.from({ length: 28 }, (_, i) => `<option value="${esc(i + 1)}" ${sel === i + 1 ? 'selected' : ''}>am ${i + 1}.</option>`).join('');
  return head + mmPlaces().map(k => {
    const e = all[k] || {}, n = e.to && mmNext(e);
    return `<div class="group">${hasSlots() ? `<div class="row"><b>${esc(slotName(k))}</b></div>` : ''}
      <label class="row"><span>Senden an</span><input type="email" class="mmto" data-k="${k}" inputmode="email" autocomplete="off" placeholder="chef@firma.de" value="${esc(e.to || '')}" onchange="setMonthMail('${k}')"></label>
      <label class="row"><span>Versandtag</span><select class="mmday" data-k="${k}" onchange="setMonthMail('${k}')">${days(e.day || 1)}</select></label>
      ${n ? `<div class="row"><span class="muted small">Nächster Nachweis: ${mmLabel(n.von, n.bis)}, ab ${dmy(n.am)}${e.sent ? `<br>Zuletzt gesendet: bis ${dmy(e.sent)}` : ''}</span></div>` : ''}
    </div>`;
  }).join('') + `<p class="hint">Am Versandtag geht der Zeitraum seit dem letzten Nachweis als PDF an die Adresse, du bekommst eine Kopie. Am 1. ist das der ganze Vormonat. Rechnet dein Arbeitgeber früher ab, wähl zum Beispiel den 20., dann geht am 20.11. der Zeitraum 20.10. bis 19.11. raus. Verschickt wird beim ersten Öffnen der App ab dem Versandtag, eine Push-Nachricht erinnert dich. Leer lassen schaltet es aus.</p>`;
}
async function setMonthMail(k) {
  const to = $(`.mmto[data-k="${k}"]`).value.trim().toLowerCase(), day = +$(`.mmday[data-k="${k}"]`).value || 1;
  if (to && !/^[^@\s,;<>]+@[^@\s,;<>]+\.[a-z]{2,}$/.test(to)) return alert('Bitte eine gültige E-Mail-Adresse eingeben.');
  const all = { ...(data.settings.monthMail || {}) }, old = all[k] || {};
  if (!to) delete all[k];
  // Neu eingerichtet: ab jetzt, nicht rückwirkend. Später geänderter Tag: lückenlos ab dem letzten Nachweis weiter.
  else all[k] = { to, day, start: (old.to && old.start) || mmPeriod(day).bis, ...(old.sent ? { sent: old.sent } : {}) };
  data.settings.monthMail = all;
  save();
  try { await pushCall('/monat-an', { tz: Intl.DateTimeFormat().resolvedOptions().timeZone, list: Object.entries(all).map(([w, e]) => ({ k: w, day: e.day, done: mmLast(e) })) }); } catch {}
  toast(to ? `✓ Der Nachweis geht jeweils am ${day}. an ${to}` : 'Monatsnachweis per E-Mail ist aus');
  openTopic('export');
}
const blobB64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
async function maybeMonthMail() {
  if (ADMIN_APP || viewing || !me || !own.ready || !isPro() || !window.jspdf?.jsPDF?.API?.autoTable || maybeMonthMail.busy) return;
  maybeMonthMail.busy = true;
  try {
    for (const [k, e] of Object.entries(data.settings.monthMail || {})) {
      if (!e.to || !e.day || (k !== 'main' && !slots[k])) continue;
      const n = mmNext(e), d = slotData(k), mark = bis => { const c = data.settings.monthMail || {}; if (c[k]) { data.settings.monthMail = { ...c, [k]: { ...c[k], sent: bis } }; save(); } };
      if (n.am > today()) continue;                                   // noch nicht fällig
      if (n.bis < d.settings.since) { mark(n.bis); continue; }        // ganz vor Beginn der Aufzeichnung
      let von = n.von;
      if (Date.parse(n.bis) - Date.parse(von) > 61 * 864e5) von = mmPeriod(e.day).von;   // lange nicht geöffnet: nur den letzten Zeitraum
      if (von < d.settings.since) von = d.settings.since;
      const pdf = await blobB64(exportPdf(0, 0, true, { d, from: von, to: n.bis, slot: k }));
      const r = await pushCall('/monat-senden', { k, an: e.to, von, bis: n.bis, name: d.settings.name || me.displayName || '', firma: hasSlots() ? slotName(k) : '', pdf }, false);
      mark(n.bis);
      if (!r.schon) toast(`📄 Nachweis ${mmLabel(von, n.bis)} an ${e.to} gesendet`);
    }
  } catch (err) { console.warn('Monatsnachweis:', err.message); }   // beim nächsten Öffnen neuer Versuch
  finally { maybeMonthMail.busy = false; }
}
addEventListener('load', () => setTimeout(maybeMonthMail, 3000));
const PRO_FEATURES = [
  ['👥', 'Team & Geschäftsführer', 'Mitarbeiter einladen, Zeiten sehen und korrigieren, mehrere Geschäftsführer und Firmen'],
  ['📤', 'Lohn-Export', 'Lexware, DATEV, Excel und CSV, mit Lohnarten und Personalnummern'],
  ['📄', 'Lohnabrechnungen', 'Abrechnungen an Mitarbeiter verteilen und die eigene automatisch einlesen'],
  ['🧳', 'Mehrere Arbeitsplätze', 'Hauptjob, Zweitjob und Minijob getrennt erfassen'],
  ['📍', 'Standort-Automatik', 'Zeit startet und stoppt automatisch an deinem Arbeitsort'],
  ['💶', 'Verdienst-Rechner', 'Brutto, Netto und Überstunden in Euro, nach amtlicher Formel'],
  ['📊', 'Export', 'Excel, CSV und Kalender (.ics) für jeden Zeitraum'],
  ['📋', 'Projekte und Fahrzeit', 'Zeiten Baustellen, Kunden und Kommissionen zuordnen, Fahrten getrennt erfassen'],
  ['📧', 'Monatsnachweis per E-Mail', 'Jeden Monat automatisch als PDF an Chef, Lohnbüro oder Steuerberater'],
  ['🔔', 'Benachrichtigungen', 'Push bei Anfragen, Antworten und neuen Lohnabrechnungen'],
];
function proHtml() {
  const day = t => new Date(t).toLocaleDateString('de-DE');
  const why = isAdmin() ? 'Als Entwickler' : aboOn() ? `${proAbo.plan === 'jahr' ? 'Jahresabo' : 'Monatsabo'}, ${proAbo.endet ? 'endet am' : 'verlängert sich am'} ${day(proAbo.bis)}`
    : proSlot ? `Platz ${proSlot.n} von ${PRO_PLACES}, kostenlos bis Dayliner im App Store ist` : proFirm() ? 'Über deine Firma' : 'Kostenlos in der Testphase';
  const buy = `<button class="big" onclick="buyPro('monat')">Monatlich · ${PRO_PRICE.monat}</button>
    <button class="pill wide" style="margin-top:8px" onclick="buyPro('jahr')">Jährlich · ${PRO_PRICE.jahr} <span class="green">· 30 % gespart</span></button>
    <p class="muted small" style="margin:12px 0 0">Endpreise, gemäß § 19 UStG ohne Umsatzsteuer. Das Abo verlängert sich automatisch und ist jederzeit zum Ende der Laufzeit kündbar. Es gelten die <a class="link" href="${WEB}agb.html" target="_blank" rel="noopener">AGB</a> mit <a class="link" href="${WEB}agb.html#widerruf" target="_blank" rel="noopener">Widerrufsbelehrung</a>.</p>`;
  const top = isPro() ? `<p class="green" style="margin:0 0 8px"><b>✓ Aktiv</b></p><p class="muted small" style="margin:0">${why}. Du nutzt alle Funktionen.</p>
      ${aboOn() ? '<button class="pill wide" style="margin-top:12px" onclick="manageAbo()">Abo verwalten (Zahlungsart, Rechnungen)</button>' : ''}`
    : proCount == null ? '<p class="muted small" style="margin:0">Lädt …</p>'
    : proFree() && !aboTest && !me.emailVerified ? `<p style="margin:0 0 4px"><b>Noch ${proFree()} von ${PRO_PLACES} Plätzen frei</b></p>
      <p class="muted small" style="margin:0 0 12px">Bestätige zuerst deine E-Mail-Adresse ${esc(me.email || '')}, dann bekommst du deinen Gratis-Platz. Den Link findest du in der Bestätigungs-Mail.</p>
      <button class="big" onclick="checkVerify()">Ich habe bestätigt</button>
      <button class="pill wide" style="margin-top:8px" onclick="sendVerify()">Bestätigungs-Mail neu senden</button>`
    : proFree() && !aboTest ? `<p style="margin:0 0 4px"><b>Noch ${proFree()} von ${PRO_PLACES} Plätzen frei</b></p>
      <p class="muted small" style="margin:0 0 12px">Dayliner ist noch in der Testphase. Die ersten ${PRO_PLACES} nutzen Pro kostenlos, bis Dayliner im App Store ist.</p>
      <button class="big" onclick="claimPro()">Platz sichern</button>`
    : `<p style="margin:0 0 4px"><b>Alle ${PRO_PLACES} Gratis-Plätze sind vergeben</b></p><p class="muted small" style="margin:0 0 12px">Hol dir Pro als Abo. Die Basis bleibt kostenlos.</p>${buy}`;
  return `<div id="proview"><div class="card procard center">
    <div class="prologo">PRO</div>
    <h2 style="margin:12px 0 4px">Dayliner Pro</h2>
    ${top}
  </div>
  <div class="label">Das ist in Pro enthalten</div>
  <div class="group">${PRO_FEATURES.map(([i, t, d]) => `<div class="row profeat"><span class="ti">${i}</span><span class="tt"><b>${t}</b><span class="muted small">${d}</span></span>${isPro() ? '<span class="green">✓</span>' : '<span class="muted">🔒</span>'}</div>`).join('')}</div>
  <div class="label">Immer kostenlos</div>
  <div class="group"><div class="row"><span>Stempeln, Pausen, Kalender, Statistik, Überstunden und Urlaub</span><span class="green">✓</span></div><div class="row"><span>PDF-Arbeitszeitnachweis</span><span class="green">✓</span></div></div>
  <p class="hint">Mitarbeiter einer Firma bekommen Pro über ihre Firma. Die ersten ${PRO_PLACES} nutzen Pro kostenlos, bis Dayliner im App Store ist, und bekommen vorher Bescheid. Deine Zeiten bleiben dir immer erhalten.</p>
  ${cancelBtn()}</div>`;
}

// ---------- Projekte (Pro): Baustellen, Kunden, Kommissionen und Fahrzeit ----------
// Zeitblock: prj = Projekt-ID, t: 'f' = Fahrt (zählt als Arbeitszeit, wird getrennt ausgewiesen). Eine Fahrt ohne Projekt
// bekommt das Projekt, bei dem man ankommt (Anfahrt). In einer Firma liegen die Projekte in companies/{cid}/projects
// (alle Aktiven lesen, legen an und ändern), ohne Firma persönlich in settings.projects. Zusammengelegt: to = Ziel-ID.
const PRJ = {};          // cid -> Liste der Firmenprojekte (onSnapshot)
let prjNext;             // gewähltes Projekt für den nächsten Start (undefined = zuletzt benutztes)
const prjCid = () => viewing ? cid : curSlot === 'main' ? cid : slots[curSlot]?.cid || null;
const prjOn = () => !ADMIN_APP && !!me && isPro();
function prjWatch(c) {
  if (!c || PRJ[c] || !me) return;
  PRJ[c] = [];
  unsubs.push(fb.db.collection(`companies/${c}/projects`).onSnapshot(q => {
    PRJ[c] = q.docs.map(d => ({ id: d.id, ...d.data() }));
    if ($('#sheet').hidden) refresh(); else if ($('#prjpl')) prjPickList(); else if (currentTopic === 'projects') openTopic('projects');
  }, () => {}));
}
function prjList(c = prjCid()) {   // alle Projekte des aktuellen Bereichs (Firma oder persönlich)
  if (c) { prjWatch(c); return PRJ[c] || []; }
  return data.settings.projects || [];
}
function prjWarm() { if (!prjOn()) return; prjWatch(cid); for (const x of Object.values(slots)) prjWatch(x.cid); }   // Namen für Statistik und Export
const prjActive = (c = prjCid()) => prjList(c).filter(p => !p.done && !p.to).sort((a, b) => a.name.localeCompare(b.name, 'de'));
function prjById(id) {   // über alle geladenen Listen, folgt Zusammenlegungen
  for (let i = 0; id && i < 4; i++) {
    const p = [...Object.values(PRJ).flat(), ...((mainData || data).settings.projects || [])].find(x => x.id === id);
    if (!p?.to) return p || null;
    id = p.to;
  }
  return null;
}
const prjName = id => prjById(id)?.name || 'Projekt';
const prjInfo = p => [p?.kunde, p?.nr].filter(Boolean).join(' · ');
const blockMs = x => Math.max(0, (x.e ?? Date.now()) - x.s);
const lastPrj = () => { const l = data.sessions.filter(x => x.prj).sort((a, b) => b.s - a.s)[0], p = l && prjById(l.prj); return p && !p.done ? p.id : null; };
const curPrj = () => { const run = data.sessions.find(x => x.e == null); return run ? run.prj || null : prjNext !== undefined ? prjNext : lastPrj(); };
function prjStart() { if (!prjOn()) return {}; const p = curPrj(); prjNext = undefined; return p ? { prj: p } : {}; }

// Startseite: Projekt wählen bzw. wechseln, Fahrt starten. Nur wenn es aktive Projekte gibt und der Nutzer die Zeile
// nicht unter Setup → Projekte ausgeschaltet hat (Dominik, 26.11.2026). Ein laufender Projekt- oder Fahrtblock bleibt sichtbar.
const prjHome = () => data.settings.prjHome !== false;
function prjHomeSet(on) { data.settings.prjHome = on; save(); updateStart(); toast(on ? 'Projekte stehen auf der Startseite' : 'Projekte von der Startseite ausgeblendet'); }
function prjRowUpdate(state) {
  const row = $('#prjrow'); if (!row) return;
  const run = data.sessions.find(x => x.e == null), fahrt = run?.t === 'f', p = curPrj();
  const on = prjOn() && (!viewing || asSelf()) && (fahrt || !!run?.prj || (prjHome() && prjActive().length > 0));
  row.hidden = !on; if (!on) return;
  const key = [state, p, fahrt, prjList().length].join('|');
  if (row.dataset.k === key) return;
  row.dataset.k = key;
  const label = fahrt ? (p ? `🚗 Fahrt zu ${esc(prjName(p))}` : '🚗 Fahrt · Ziel wählen') : `📍 ${p ? esc(prjName(p)) : 'Projekt wählen'}`;
  row.innerHTML = `<button class="pill prjchip" onclick="openPrjPicker()"><span>${label}</span><span class="muted">▾</span></button>
    ${fahrt || state === 'pause' ? '' : '<button class="pill prjfahrt" onclick="doFahrt()">🚗 Fahrt</button>'}`;
}
function doFahrt() {
  if (stampGuard()) return;
  const run = data.sessions.find(x => x.e == null);
  if (!run && !stopElsewhere()) return;
  if (run) run.e = Date.now();
  newSession({ t: 'f' });
  save(); haptic(); updateStart(); toast('🚗 Fahrt läuft. Bei Ankunft das Projekt antippen.');
}
function prjPick(id) {   // aus dem Auswahlfenster: läuft etwas, sofort wechseln; sonst für den nächsten Start merken
  closeSheet();
  const run = data.sessions.find(x => x.e == null);
  if (!run) { prjNext = id; updateStart(); toast(id ? `📍 ${prjName(id)} für den nächsten Start` : 'Ohne Projekt'); return; }
  if (stampGuard()) return;
  if (run.t !== 'f' && (run.prj || null) === id) return;
  if (run.t === 'f' && !run.prj && id) run.prj = id;   // Anfahrt gehört zum Ziel
  run.e = Date.now();
  newSession(id ? { prj: id } : {});
  save(); haptic(); updateStart(); toast(id ? `📍 Gewechselt zu ${prjName(id)}` : 'Weiter ohne Projekt');
}

// Auswahlfenster mit Suche; was es noch nicht gibt, wird gleich angelegt (vorher ähnliche Namen zeigen)
function openPrjPicker() {
  const running = data.sessions.some(x => x.e == null);
  sheet(`<div class="sheet-head"><h2>Projekt</h2><button class="pill sm" onclick="closeSheet()">Abbrechen</button></div>
  <div class="group"><label class="row"><input id="prjq" class="full" placeholder="Suchen oder neu anlegen" autocomplete="off" oninput="prjPickList()"></label></div>
  <div id="prjpl"></div>
  <p class="hint">${running ? 'Antippen wechselt sofort: Der laufende Block endet, der neue beginnt ohne Pause. Läuft eine Fahrt, zählt sie zum gewählten Projekt.' : 'Gilt für den nächsten Start.'} Projekte verwaltest du unter Setup → Projekte.</p>`);
  prjPickList();
}
function prjPickList() {
  const q = ($('#prjq')?.value || '').trim(), ql = q.toLowerCase(), cur = curPrj();
  const used = {}; for (const x of data.sessions) if (x.prj) used[x.prj] = Math.max(used[x.prj] || 0, x.s);
  const list = prjActive().filter(p => !ql || `${p.name} ${p.kunde || ''} ${p.nr || ''} ${p.adr || ''}`.toLowerCase().includes(ql))
    .sort((a, b) => (used[b.id] || 0) - (used[a.id] || 0));
  const exact = prjActive().some(p => p.name.toLowerCase() === ql);
  $('#prjpl').innerHTML = `<div class="group">${list.map(p => `<button class="row" onclick="prjPick(${jsArg(p.id)})"><span>${esc(p.name)}${prjInfo(p) ? `<div class="muted small">${esc(prjInfo(p))}</div>` : ''}</span>${p.id === cur ? '<span class="green">✓</span>' : ''}</button>`).join('')}
    ${q && !exact ? `<button class="row" onclick="prjForm(null, 'pick')"><span>➕ Neu anlegen: <b>${esc(q)}</b>${list.length ? `<div class="muted small">Oben stehen ähnliche Projekte, vielleicht gibt es es schon.</div>` : ''}</span></button>` : ''}
    <button class="row" onclick="prjPick(null)"><span class="muted">Ohne Projekt</span>${!cur ? '<span class="green">✓</span>' : ''}</button></div>`;
}

// Anlegen und Bearbeiten (Name Pflicht, Kunde, Kommissionsnummer, Adresse freiwillig)
const prjBoss = () => !prjCid() || (prjCid() === cid && isOwner());
function prjForm(id, back = 'topic') {
  const p = id ? prjById(id) || {} : { name: ($('#prjq')?.value || '').trim() }, f = (k, l, ph) => `<label class="row"><span>${l}</span><input id="pf_${k}" value="${esc(p[k] || '')}" placeholder="${ph}" autocomplete="off"></label>`;
  const others = prjActive().filter(x => x.id !== id);
  sheet(`<div class="sheet-head"><button class="pill sm" onclick="${back === 'pick' ? 'openPrjPicker()' : "openTopic('projects')"}">‹</button><h2>${id ? 'Projekt bearbeiten' : 'Neues Projekt'}</h2><button class="pill sm green" onclick="prjSave(${id ? jsArg(id) : 'null'}, ${jsArg(back)})">Sichern</button></div>
  <div class="group">${f('name', 'Name', 'z. B. Müller Bad')}${f('kunde', 'Kunde', 'freiwillig')}${f('nr', 'Kommission / Nr.', 'freiwillig')}${f('adr', 'Adresse', 'freiwillig')}</div>
  ${id && prjBoss() ? `<div class="group"><label class="row"><span>Abgeschlossen<div class="muted small">Steht dann nicht mehr in der Auswahl, die Zeiten bleiben.</div></span><input type="checkbox" id="pf_done" ${p.done ? 'checked' : ''}></label>
    ${others.length ? `<label class="row"><span>Zusammenlegen mit</span><select id="pf_to"><option value="">nicht zusammenlegen</option>${others.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label>` : ''}</div>
    <p class="hint">Zusammenlegen: Alle Zeiten dieses Projekts zählen ab sofort zum gewählten Projekt, auch die schon gestempelten. Gut für doppelt angelegte Projekte.</p>` : ''}
  ${prjCid() ? '<p class="hint">Alle in der Firma sehen und benutzen dieselben Projekte.</p>' : ''}`);
  $('#pf_name').focus();
}
async function prjSave(id, back) {
  const v = k => ($('#pf_' + k)?.value || '').trim().slice(0, 80), name = v('name');
  if (!name) return alert('Bitte einen Namen eintragen.');
  const f = { name, kunde: v('kunde'), nr: v('nr'), adr: v('adr') };
  if (id && $('#pf_done')) f.done = $('#pf_done').checked;
  const to = $('#pf_to')?.value;
  if (to && !confirm(`„${name}“ mit „${prjName(to)}“ zusammenlegen? Das lässt sich nicht rückgängig machen.`)) return;
  if (to) f.to = to;
  if (!id && prjActive().some(p => p.name.toLowerCase() === name.toLowerCase())) return alert('Ein Projekt mit diesem Namen gibt es schon.');
  const c = prjCid();
  if (c) {
    const r = id ? ref(`companies/${c}/projects/${id}`) : fb.db.collection(`companies/${c}/projects`).doc();
    const doc = id ? f : { ...f, by: me.uid, at: Date.now(), done: false };
    if (!id) PRJ[c] = [...(PRJ[c] || []), { id: r.id, ...doc }];   // sofort in der Auswahl, bevor der Server antwortet
    id ? r.update(f).catch(cloudError) : r.set(doc).catch(cloudError);
    id = id || r.id;
  } else {
    const list = data.settings.projects || [];
    if (id) data.settings.projects = list.map(p => p.id === id ? { ...p, ...f } : p);
    else { id = 'p' + crypto.getRandomValues(new Uint32Array(2)).join('').slice(0, 12); data.settings.projects = [...list, { id, ...f, done: false }]; }
    save();
  }
  if (back === 'pick') prjPick(id); else openTopic('projects');
}
function prjTopicHtml() {
  const all = prjList().filter(p => !p.to).sort((a, b) => a.name.localeCompare(b.name, 'de')), act = all.filter(p => !p.done), done = all.filter(p => p.done);
  const sums = Object.fromEntries(prjSums([data], '2000-01-01', '2999-12-31').map(x => [x.id, x.work + x.fahrt]));
  const row = p => `<button class="row" onclick="prjForm(${jsArg(p.id)})"><span>${esc(p.name)}${prjInfo(p) ? `<div class="muted small">${esc(prjInfo(p))}</div>` : ''}</span><span class="muted">${sums[p.id] ? hm(sums[p.id]) + ' Std. ' : ''}›</span></button>`;
  return `<p class="hint" style="margin-top:0">Ordne deine Zeiten Baustellen, Kunden oder Kommissionen zu. Auf der Startseite wählst du das Projekt, wechselst ohne Pause und stempelst Fahrten. Fahrzeit zählt als Arbeitszeit und wird getrennt ausgewiesen.${prjCid() ? ' In deiner Firma nutzen alle dieselbe Liste.' : ''}</p>
  <div class="group"><label class="row"><span>Auf der Startseite zeigen<div class="muted small">Projektwahl und Fahrt unter der Uhr, sobald es ein aktives Projekt gibt</div></span><input type="checkbox" ${prjHome() ? 'checked' : ''} onchange="prjHomeSet(this.checked)"></label></div>
  <button class="pill wide" onclick="prjForm(null)">➕ Neues Projekt</button>
  ${act.length ? `<div class="label">Aktiv</div><div class="group">${act.map(row).join('')}</div>` : '<p class="hint center">Noch keine Projekte.</p>'}
  ${done.length ? `<details class="month"><summary><span>Abgeschlossen (${done.length})</span></summary><div class="group">${done.map(row).join('')}</div></details>` : ''}
  <p class="hint">Die Stunden rechts sind deine eigenen, ohne Pausenabzug. Die Summen aller Mitarbeiter stehen in der Statistik der Firma.</p>`;
}

// Summen je Projekt über einen oder mehrere Datensätze (ohne Pausenabzug, wie gestempelt)
function prjSums(sets, from, to) {
  const m = {};
  for (const d of sets) for (const x of d?.sessions || []) {
    const day = ymd(new Date(x.s));
    if (day < from || day > to || (!x.prj && x.t !== 'f')) continue;
    const p = x.prj ? prjById(x.prj) : null, k = p?.id || (x.prj ? 'x' : '');
    const e = m[k] ||= { id: k, name: p ? p.name : x.prj ? 'Unbekanntes Projekt' : 'Fahrt ohne Projekt', info: prjInfo(p), work: 0, fahrt: 0, who: new Set() };
    e[x.t === 'f' ? 'fahrt' : 'work'] += blockMs(x); e.who.add(d);
  }
  return Object.values(m).map(x => ({ ...x, people: x.who.size })).sort((a, b) => b.work + b.fahrt - a.work - a.fahrt);
}
function prjDayText(sess) {   // „Müller Bad 5:00 · Fahrt 0:40“ für PDF und Export
  if (!sess.some(x => x.prj || x.t === 'f')) return '';
  const m = new Map();
  for (const x of sess) { const k = x.t === 'f' ? 'Fahrt' : x.prj ? prjName(x.prj) : 'ohne Projekt'; m.set(k, (m.get(k) || 0) + blockMs(x)); }
  return [...m].map(([k, v]) => `${k} ${hm(v)}`).join(' · ');
}
function prjStatsHtml(sets, from, to, team) {
  const ps = prjSums(sets, from, to);
  if (!ps.length) return '';
  const fahrt = ps.reduce((a, x) => a + x.fahrt, 0);
  return `<div class="label">${team ? 'Projekte (alle Mitarbeiter)' : 'Projekte'}</div><div class="group">
    ${ps.map(x => `<div class="row"><span>${esc(x.name)}<div class="muted small">${[x.info, x.fahrt ? `davon Fahrt ${hm(x.fahrt)}` : '', team ? `${x.people} ${x.people === 1 ? 'Person' : 'Personen'}` : ''].filter(Boolean).map(esc).join(' · ')}</div></span><b>${hours(x.work + x.fahrt)}</b></div>`).join('')}
    ${fahrt ? `<div class="row"><span>🚗 Fahrzeit gesamt</span><b>${hours(fahrt)}</b></div>` : ''}</div>
  <p class="hint">Wie gestempelt, ohne Pausenabzug. Fahrten zählen zum Projekt, zu dem gefahren wurde.</p>`;
}

// Tages-Editor: zweite Zeile je Zeitblock mit Art und Projekt
const prjEditOn = () => prjOn();
function prjRowEdit(r) {
  const act = prjActive(), extra = r.prj && !act.some(p => p.id === r.prj) ? [{ id: r.prj, name: prjName(r.prj) }] : [];
  return `<div class="row erow2"><select class="et"><option value="">Arbeit</option><option value="f" ${r.t === 'f' ? 'selected' : ''}>🚗 Fahrt</option></select>
    <select class="ep"><option value="">Ohne Projekt</option>${[...extra, ...act].map(p => `<option value="${esc(p.id)}" ${p.id === r.prj ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></div>`;
}
