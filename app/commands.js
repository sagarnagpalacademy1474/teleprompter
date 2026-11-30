/* "Commands" help panel: lists every voice command with the phrases from the current settings,
 * when it is heard and what it does. Opened from the top bar and from the prompter (when not playing).
 * Commands.show(settings, note)  settings = effective values (Settings.resolve(...).values or global)
 */
(function (root) {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function phrases(p) {
    var list = String(p || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    if (!list.length) return '<span class="cmd-off">Band hai (Settings mein koi phrase nahi)</span>';
    return list.map(function (x) { return '<span class="cmd-say">' + esc(x) + '</span>'; }).join(' ');
  }
  var START_MODE = {
    'wake+firstline': 'Wake phrase bolo, ya seedha script ki pehli line padhna shuru karo.',
    'wake': 'Sirf wake phrase bolne par take shuru hota hai.',
    'firstline': 'Script ki pehli line padhna shuru karo, prompter khud chal padega. (Ready mein wake phrase band hai.)',
    'auto': 'Script khulte hi take apne aap shuru ho jaata hai.'
  };

  function card(title, say, when, does, tip) {
    return '<div class="cmd-card"><h3>' + title + '</h3>' +
      '<div class="cmd-row"><b>Bolo</b><div>' + say + '</div></div>' +
      '<div class="cmd-row"><b>Kab</b><div>' + when + '</div></div>' +
      '<div class="cmd-row"><b>Kya hota hai</b><div>' + does + '</div></div>' +
      (tip ? '<p class="cmd-tip">' + tip + '</p>' : '') + '</div>';
  }

  function html(S, note) {
    S = S || {};
    var out = [];
    out.push('<p class="cmd-intro">Ye commands <b>Prompter screen</b> par, <b>Voice scroll</b> mode mein chalti hain. ' +
      'Script kholne ke baad ek baar screen tap karke mic on karo, uske baad sab hands free hai. 3-2-1 countdown ke time koi command nahi suni jaati.' +
      (note ? ' ' + esc(note) : '') + '</p>');
    if (S.scrollMode === 'manual') out.push('<p class="cmd-warn">Abhi Scroll mode "Manual" hai, isliye voice commands band hain. Settings mein Scroll mode "Voice" karo.</p>');

    out.push(card('&#9654;&#65039; Start / Resume', phrases(S.wakePhrase),
      'Ready (take shuru hone se pehle) ya Paused.',
      'Ready mein: 3-2-1 countdown, phir take shuru. Paused mein: bina countdown wahin se aage chalu.',
      START_MODE[S.startMode] || ''));
    out.push(card('&#128260; Restart (naya take)', phrases(S.restartPhrase),
      'Kabhi bhi: Ready, Running ya Paused, beech script mein bhi.',
      'Take number +1, script top par, phir 3-2-1 countdown ke baad naya take.',
      '"prompter ..." wale phrases padhte padhte beech mein bhi kaam karte hain. Baaki phrases (jaise "phir se shuru") thoda ruk ke, akele bolne par hi maane jaate hain.'));
    out.push(card('&#9208;&#65039; Pause', phrases(S.stopPhrase),
      'Sirf Running (script chal rahi ho).',
      'Scroll wahin ruk jaata hai. Aage badhne ke liye Start phrase bolo.',
      '"prompter pause" beech script mein bhi chalta hai. Baaki phrases ruk ke akele bolo.'));
    out.push(card('&#9197;&#65039; Next script', phrases(S.nextPhrase),
      'Sirf Ready ya Paused, aur jab script kisi folder se kholi ho.',
      'Usi folder ki agli script khul jaati hai. Last script par ho to message aata hai.'));
    out.push(card('&#9198;&#65039; Previous script', phrases(S.prevPhrase),
      'Sirf Ready ya Paused, aur jab script kisi folder se kholi ho.',
      'Usi folder ki pichli script khul jaati hai. Pehli script par ho to message aata hai.'));

    out.push('<div class="cmd-card"><h3>&#10024; Apne aap (koi command nahi)</h3><ul>' +
      '<li><b>Take khatam:</b> last line padhne ke baad 2 second chup raho. "Take done" aata hai, script top par, Take number +1.</li>' +
      '<li><b>Jump:</b> kisi bhi word par tap karo, prompter wahin se follow karega.</li></ul></div>');
    out.push('<div class="cmd-card"><h3>&#9881;&#65039; Phrases badlo</h3><p>Settings &rsaquo; Voice mein har command ke phrases comma laga ke likho. ' +
      'Ye setting sab scripts ke liye, ek folder ke liye, ya sirf ek script ke liye alag rakh sakte ho. Koi phrase script ke andar likha ho to editor warning deta hai.</p></div>');
    out.push('<div class="cmd-card"><h3>&#9000;&#65039; Keyboard (laptop)</h3><ul>' +
      '<li><b>Space:</b> Start / Pause</li><li><b>R:</b> Restart</li>' +
      '<li><b>&larr; / &rarr;:</b> Pichli / agli script</li><li><b>Esc:</b> Bahar</li></ul></div>');
    out.push('<p class="cmd-tip">Ye panel khula ho tab tak prompter voice commands nahi sunta.</p>');
    return out.join('');
  }

  var openBg = null;
  function close() { if (openBg) { openBg.remove(); openBg = null; document.removeEventListener('keydown', onKey, true); } }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); } }
  function show(S, note) {
    close();
    var bg = document.createElement('div'); bg.className = 'modal-bg cmd-bg';
    bg.innerHTML = '<div class="modal wide cmd-modal" role="dialog" aria-label="Voice commands"><h2>&#127908; Voice commands</h2>' +
      '<div class="mbody">' + html(S, note) + '</div><div class="btns"><button class="primary">Close</button></div></div>';
    bg.querySelector('.btns button').onclick = close;
    bg.addEventListener('mousedown', function (e) { if (e.target === bg) close(); });
    // keep taps inside the panel from reaching the prompter behind it
    bg.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(bg);
    openBg = bg;
  }

  var api = { show: show, close: close, isOpen: function () { return !!openBg; }, html: html };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Commands = api;
})(this);
