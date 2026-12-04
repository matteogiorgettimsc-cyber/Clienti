/* Prove automatiche del calcolo dei punti: node --test prove/
   Gli esempi vengono dal riepilogo «Le regole dei punti» e dalla scheda «Punti della bottega – proposta per Anita» (17-19/11/2026). */
const test = require('node:test');
const assert = require('node:assert/strict');
const P = require('../punti.js');
P.impostaAvvio({ dal: '' });   // le prove di prima: punti senza attesa (la partenza ha le sue prove in fondo)

const piu = (data, giorni) => new Date(Date.parse(data + 'T00:00:00Z') + giorni * 86400000).toISOString().slice(0, 10);
const S = (data, nome, cent, extra = {}) => ({ nome, importoCent: cent, scadenza: piu(data, 20), ...extra });   // «Salvali tu», 30-11 giorni
const U = (data, nome, cent, extra = {}) => ({ nome, importoCent: cent, scadenza: piu(data, 5), ...extra });    // 10 giorni o meno
const B = (nome, cent, extra = {}) => ({ nome, importoCent: cent, bottega: true, ...extra });                     // fatto in bottega
const N = (nome, cent, extra = {}) => ({ nome, importoCent: cent, ...extra });                                    // tutto il resto
const PANE = () => B('Pane', 350, { pane: true });

test('punti per euro: 1, 2, 3, 4 e i confini dei giorni', () => {
  const d = '2026-11-20';
  assert.equal(P.puntiPerEuro(N('pasta', 100), d), 1);
  assert.equal(P.puntiPerEuro(B('pane', 100), d), 2);
  assert.equal(P.puntiPerEuro({ importoCent: 100, scadenza: piu(d, 30) }, d), 3);
  assert.equal(P.puntiPerEuro({ importoCent: 100, scadenza: piu(d, 11) }, d), 3);
  assert.equal(P.puntiPerEuro({ importoCent: 100, scadenza: piu(d, 10) }, d), 4);
  assert.equal(P.puntiPerEuro({ importoCent: 100, scadenza: d }, d), 4);              // fino al giorno di scadenza
  assert.equal(P.puntiPerEuro({ importoCent: 100, scadenza: piu(d, 31) }, d), 1);
  assert.equal(P.puntiPerEuro({ importoCent: 100, scadenza: piu(d, -1) }, d), 1);     // scaduto: non si vende, conta 1
  assert.equal(P.puntiPerEuro({ importoCent: 100, bottega: true, scadenza: piu(d, 20) }, d), 3); // vale la regola più alta
});

test('esempio del riepilogo: pasta, yogurt «Salvali tu», pane = 49 punti', () => {
  const d = '2026-11-20';
  const r = P.puntiSpesa({ data: d, righe: [N('Pasta', 590), S(d, 'Yogurt', 1230), B('Pane della bottega', 350)] });
  assert.equal(r.totaleCent, 2170);
  assert.equal(r.lordi, 49);   // 49,80 arrotondato per difetto
  assert.equal(r.punti, 49);
});

/* ---------- 1. Famiglia, spesa grande ogni settimana: buono il 18 ---------- */
const famiglia = {
  iscrittoIl: '2026-10-05',
  spese: [
    { id: 'f1', data: '2026-11-04', righe: [N('pecorino, riso, passata, pasta', 2790), S('2026-11-04', 'uova ×6 e yogurt greco', 1512, { prodottoSettimana: true }), PANE()] },
    { id: 'f2', data: '2026-11-11', righe: [N('parmigiano, ceci, lenticchie, fesa, latte', 2795), S('2026-11-11', 'mozzarella di bufala ×2', 790, { prodottoSettimana: true }), PANE()] },
    { id: 'f3', data: '2026-11-18', righe: [N('pecorino, farina, passata, noci, latte', 2490), S('2026-11-18', 'burro', 350, { prodottoSettimana: true }), U('2026-11-18', 'emmental 200 g', 530), PANE()] },
    { id: 'f4', data: '2026-11-25', buonoUsato: '2026-11-1', righe: [N('riso, pasta, passata, parmigiano', 2830), N('miele', 600, { prodottoSettimana: true }), S('2026-11-25', 'bresaola e würstel', 996), PANE()] }
  ]
};

test('famiglia: 80, 58, 63, 86 punti; 287 nel mese; buono il 18; restano 87', () => {
  const punti = famiglia.spese.map(s => P.puntiSpesa(s).punti);
  assert.deepEqual(punti, [80, 58, 63, 66]);              // il 25: 71,18 − 5 del buono = 66
  const m = P.mese(famiglia, '2026-11-30');
  assert.equal(m.missioni.find(x => x.id === 'settimana').completa, true);   // prodotto della settimana in 4 settimane: +20
  assert.equal(m.totale, 287);
  assert.equal(m.buoniGuadagnati, 1);
  assert.equal(m.nelBarattolo, 87);
  const b = P.buoni(famiglia, '2026-11-30');
  assert.equal(b.length, 1);
  assert.equal(b[0].guadagnatoIl, '2026-11-18');
  assert.equal(b[0].scade, '2026-12-31');
  assert.equal(b[0].stato, 'usato');
  assert.equal(P.buonoUsabile(4776), true);
});

/* ---------- 2. Cliente fedele, 35 € a settimana: buono grazie all'avviso ---------- */
const fedele = {
  iscrittoIl: '2026-10-05',
  spese: [
    { id: 'c1', data: '2026-11-02', righe: [N('pecorino, riso, passata, ceci, latte', 3210), PANE()] },
    { id: 'c2', data: '2026-11-09', righe: [N('parmigiano, fesa, pasta, passata, latte', 3080), PANE()] },
    { id: 'c3', data: '2026-11-16', righe: [N('pecorino, noci, miele, riso', 3090), S('2026-11-16', 'mozzarella di bufala', 395), PANE()] },
    { id: 'c4', data: '2026-11-23', righe: [N('pasta, passata, parmigiano, lenticchie', 2235), S('2026-11-23', 'burro', 350), U('2026-11-23', 'latte bio', 350), PANE()] },
    { id: 'c5', data: '2026-11-28', righe: [N('latte', 240), S('2026-11-28', 'würstel e yogurt', 710), U('2026-11-28', 'ricotta', 260), PANE()] }
  ]
};

test('cliente fedele: 39, 37, 49, 53; il 25 «ti mancano 22 punti»; il 28 arriva a 219 e prende il buono', () => {
  assert.deepEqual(fedele.spese.map(s => P.puntiSpesa(s).punti), [39, 37, 49, 53, 41]);
  const il24 = P.mese(fedele, '2026-11-24');
  assert.equal(il24.avviso, null);                      // prima del 25 niente avviso
  const il25 = P.mese(fedele, '2026-11-25');
  assert.equal(il25.totale, 178);
  assert.equal(il25.avviso.mancano, 22);
  const fine = P.mese(fedele, '2026-11-30');
  assert.equal(fine.totale, 219);
  assert.equal(fine.buoniGuadagnati, 1);
  assert.equal(P.buoni(fedele, '2026-11-30')[0].stato, 'da usare');
});

/* ---------- 3. Cliente del pane, spese piccole: niente buono ----------
   Kefir 2,10 € e yogurt 2,40 € sono dedotti dai totali della scheda (9 + 13 + 14 punti, 17,40 € a settimana). */
const settimanaPane = lun => [
  { id: lun + 'a', data: lun, righe: [PANE(), N('latte', 240)] },
  { id: lun + 'b', data: piu(lun, 2), righe: [PANE(), S(piu(lun, 2), 'kefir', 210)] },
  { id: lun + 'c', data: piu(lun, 4), righe: [PANE(), S(piu(lun, 4), 'yogurt', 240)] }
];
const delPane = { iscrittoIl: '2026-10-05', spese: ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23'].flatMap(settimanaPane) };

test('cliente del pane: 9 + 13 + 14 = 36 a settimana, missione del pane una volta sola, 164 nel mese, niente buono', () => {
  assert.deepEqual(settimanaPane('2026-11-02').map(s => P.puntiSpesa(s).punti), [9, 13, 14]);
  assert.equal(settimanaPane('2026-11-02').reduce((t, s) => t + P.puntiSpesa(s).totaleCent, 0), 1740);
  assert.equal(P.mese(delPane, '2026-11-08').totale, 56);  // 36 + 20 della missione del pane
  const m = P.mese(delPane, '2026-11-30');
  assert.equal(m.totale, 164);
  assert.equal(m.buoniGuadagnati, 0);
  assert.equal(P.buoni(delPane, '2026-11-30').length, 0);
});

test('il 1° del mese punti e missioni ripartono da zero; il buono vale fino alla fine del mese dopo', () => {
  const dic = P.mese(fedele, '2026-12-01');
  assert.equal(dic.totale, 0);
  assert.equal(dic.missioni.every(x => x.fatto === 0), true);
  assert.equal(P.buoni(fedele, '2026-12-31')[0].stato, 'da usare');
  assert.equal(P.buoni(fedele, '2027-01-01')[0].stato, 'scaduto');
});

test('400 punti nel mese = 2 buoni; iscrizione 10 (dal 1/12/2026); amica 30 a chi invita e 20 all’amica', () => {
  const grande = { iscrittoIl: '2026-11-01', amiche: [{ data: '2026-11-03', ruolo: 'invita' }],
    spese: [{ id: 'g', data: '2026-11-02', righe: [N('spesa grande', 36000)] }] };
  const m = P.mese(grande, '2026-11-10');
  assert.equal(m.totale, 10 + 360 + 30);
  assert.equal(m.buoniGuadagnati, 2);
  assert.equal(m.nelBarattolo, 0);
  assert.equal(P.buoni(grande, '2026-11-10').length, 2);
  const invitata = { iscrittoIl: '2026-11-05', amiche: [{ data: '2026-11-05', ruolo: 'invitata' }], spese: [] };
  assert.equal(P.mese(invitata, '2026-11-05').totale, 30);
});

test('il buono si usa solo da 40 € in su; con il buono si tolgono 5 punti', () => {
  assert.equal(P.buonoUsabile(3999), false);
  assert.equal(P.buonoUsabile(4000), true);
  const r = P.puntiSpesa({ data: '2026-11-20', buonoUsato: 'x', righe: [N('spesa', 4000)] });
  assert.equal(r.lordi, 40);
  assert.equal(r.punti, 35);
});

/* ---------- i clienti della scheda per Anita (prove/scenari.js, prima nella prova dell'app) devono dare gli stessi numeri ---------- */
test('clienti di prova dell’app: famiglia 287, fedele 219, pane 164; spesa d’esempio 49', () => {
  const Prova = require('./scenari.js');
  const per = id => Prova.SCENARI.find(s => s.id === id).cliente();
  assert.equal(P.mese(per('famiglia'), '2026-11-30').totale, 287);
  assert.equal(P.mese(per('famiglia'), '2026-11-18').totale, 201);
  assert.equal(P.buoni(per('famiglia'), '2026-11-18')[0].stato, 'da usare');
  assert.equal(P.mese(per('fedele'), '2026-11-25').avviso.mancano, 22);
  assert.equal(P.mese(per('fedele'), '2026-11-30').totale, 219);
  assert.equal(P.mese(per('pane'), '2026-11-30').totale, 164);
  assert.equal(P.puntiSpesa(Prova.spesaEsempio('2026-11-20')).punti, 49);
});

/* ---------- regole cambiate dal Magazzino (dalla 1.2.0 / 1.38.0): valgono da quando si salvano ---------- */
test('regole a versioni: le spese prima del cambio restano come erano, quelle dopo usano le nuove', () => {
  const nuove = { ...P.BASE, ppe: { tutti: 2, bottega: 3, salvali: 3, ultimi: 5 }, sogliaBuono: 100, iscrizione: 15 };
  const cambio = Date.UTC(2026, 10, 15, 10, 0);   // 15/11 alle 10:00 UTC
  P.impostaRegole([{ dal: cambio, valori: nuove }]);
  try {
    const prima = { data: '2026-11-15', quando: cambio - 60000, righe: [N('pasta', 1000)] };
    const dopo = { data: '2026-11-15', quando: cambio + 60000, righe: [N('pasta', 1000)] };
    assert.equal(P.puntiSpesa(prima).punti, 10, 'spesa delle 9:59: regola vecchia');
    assert.equal(P.puntiSpesa(dopo).punti, 20, 'spesa delle 10:01: regola nuova');
    assert.equal(P.puntiSpesa({ data: '2026-11-14', righe: [N('pasta', 1000)] }).punti, 10, 'senza ora, il giorno prima: vecchia');
    assert.equal(P.puntiSpesa({ data: '2026-11-16', righe: [N('pasta', 1000)] }).punti, 20, 'senza ora, il giorno dopo: nuova');
    // iscrizione il 14 (vecchia, 10) e soglia del mese nuova (100): 10 + 10 + 20 = 40 → 0 buoni; con altri 60 € dopo il cambio → 160 → 1 buono
    const c = { iscrittoIl: '2026-11-14', spese: [prima, dopo], amiche: [] };
    const m = P.mese(c, '2026-11-20');
    assert.equal(m.totale, 10 + 10 + 20);
    assert.equal(m.soglia, 100);
    c.spese.push({ data: '2026-11-18', righe: [N('altro', 6000)] });
    const m2 = P.mese(c, '2026-11-20');
    assert.equal(m2.totale, 160); assert.equal(m2.buoniGuadagnati, 1); assert.equal(m2.nelBarattolo, 60);
    // la regola più alta vince; a pari punti vale la scadenza
    assert.deepEqual(P.categoria({ bottega: true, scadenza: '2026-12-10' }, '2026-11-20'), { tipo: 'salvali', ppe: 3 });
    assert.deepEqual(P.categoria({ bottega: true, scadenza: '2026-11-25' }, '2026-11-20'), { tipo: 'ultimi', ppe: 5 });
    // le regole di adesso
    assert.equal(P.REGOLE.sogliaBuono, 100);
  } finally { P.impostaRegole([]); }
  assert.equal(P.REGOLE.sogliaBuono, 200, 'senza versioni tornano quelle di partenza');
});

test('regole sbagliate o incomplete prendono i valori di partenza e restano nei limiti', () => {
  const r = P.completaRegole({ ppe: { tutti: -3, bottega: 'x', ultimi: 99 }, giorniSalvali: 8, giorniUltimi: 10, sogliaBuono: 0, missioni: [{ id: 'pane', punti: 30, serve: 2 }] });
  assert.equal(r.ppe.tutti, 0); assert.equal(r.ppe.bottega, 2); assert.equal(r.ppe.ultimi, 20); assert.equal(r.ppe.salvali, 3);
  assert.equal(r.giorniSalvali, 8); assert.equal(r.giorniUltimi, 7, 'gli ultimi giorni restano sotto «Salvali tu»');
  assert.equal(r.sogliaBuono, 10);
  const pane = r.missioni.find(x => x.id === 'pane');
  assert.equal(pane.punti, 30); assert.equal(pane.serve, 2); assert.match(pane.testo, /2 giorni/);
  assert.equal(r.missioni.find(x => x.id === 'settimana').punti, 20);
});

/* ---------- partenza dei punti (app 1.5.0, Magazzino 1.46.0): tutto dal 1° gennaio 2027, tranne le tessere di prova ---------- */
const conPartenza = (dal, fn) => { P.impostaAvvio(dal === undefined ? null : { dal }); try { fn(); } finally { P.impostaAvvio({ dal: '' }); } };
const RIEPILOGO = d => [N('Pasta', 590), S(d, 'Yogurt', 1230), B('Pane della bottega', 350)];   // 49 punti

test('partenza: senza «avvio» vale il 1° gennaio 2027; «dal» vuoto = nessuna attesa', () => {
  conPartenza(undefined, () => {
    assert.equal(P.partenza(), '2027-01-01');
    assert.equal(P.attiva('2026-12-31'), false); assert.equal(P.attiva('2027-01-01'), true);
    assert.equal(P.attiva('2026-12-04', true), true, 'tessera di prova: sempre');
  });
  conPartenza('', () => { assert.equal(P.partenza(), ''); assert.equal(P.attiva('2026-12-04'), true); });
  conPartenza('2026-12-15', () => { assert.equal(P.attiva('2026-12-14'), false); assert.equal(P.attiva('2026-12-15'), true); });
  conPartenza('sbagliata', () => assert.equal(P.partenza(), '', 'una data sbagliata non blocca i punti'));
});

test('partenza: prima del 1° gennaio la spesa dà 0 punti, la tessera di prova i suoi 49', () => {
  conPartenza('2027-01-01', () => {
    const d = '2026-12-10';
    const r = P.puntiSpesa({ data: d, righe: RIEPILOGO(d) });
    assert.equal(r.punti, 0); assert.equal(r.attesa, true); assert.equal(r.totaleCent, 2170);
    assert.ok(r.righe.every(x => x.puntiPerEuro === 0));
    const p = P.puntiSpesa({ data: d, righe: RIEPILOGO(d) }, true);
    assert.equal(p.punti, 49); assert.equal(p.attesa, false);
    const g = P.puntiSpesa({ data: '2027-01-02', righe: RIEPILOGO('2027-01-02') });
    assert.equal(g.punti, 49, 'dal 1° gennaio per tutti');
  });
});

test('partenza: dicembre a zero, niente missioni né avviso; benvenuto e amica arrivano il 1° gennaio', () => {
  conPartenza('2027-01-01', () => {
    const pane = (data) => ({ id: 'p' + data, data, righe: [PANE()] });
    const cliente = { iscrittoIl: '2026-12-04', amiche: [{ data: '2026-12-12', ruolo: 'invita' }],
      spese: [{ id: 's1', data: '2026-12-10', righe: RIEPILOGO('2026-12-10') }, pane('2026-12-14'), pane('2026-12-15'), pane('2026-12-16')] };
    const dic = P.mese(cliente, '2026-12-27');
    assert.equal(dic.totale, 0); assert.equal(dic.nelBarattolo, 0);
    assert.equal(dic.partenza, '2027-01-01'); assert.equal(dic.avviso, null, 'niente «ti mancano» prima della partenza');
    assert.equal(dic.missioni.find(x => x.id === 'pane').fatto, 0, 'il pane di dicembre non conta');
    assert.ok(dic.movimenti.filter(x => x.tipo === 'spesa').every(x => x.punti === 0 && x.attesa));
    assert.ok(!dic.movimenti.some(x => x.tipo === 'iscrizione' || x.tipo === 'amica'));
    const gen = P.mese({ ...cliente, spese: [...cliente.spese, { id: 's9', data: '2027-01-03', righe: RIEPILOGO('2027-01-03') }] }, '2027-01-05');
    assert.equal(gen.partenza, null);
    const isc = gen.movimenti.find(x => x.tipo === 'iscrizione'), am = gen.movimenti.find(x => x.tipo === 'amica');
    assert.equal(isc.data, '2027-01-01'); assert.equal(isc.punti, 10);
    assert.equal(am.data, '2027-01-01'); assert.equal(am.punti, 30);
    assert.equal(gen.totale, 10 + 30 + 49, 'benvenuto + amica + la spesa di gennaio');
    assert.deepEqual(P.buoni(cliente, '2026-12-31'), [], 'nessun buono a dicembre');
  });
});

test('partenza: la tessera di prova prende tutto da subito, anche il buono di dicembre', () => {
  conPartenza('2027-01-01', () => {
    const spese = Array.from({ length: 5 }, (_, i) => ({ id: 'g' + i, data: '2026-12-' + String(10 + i), righe: [N('Spesa grande', 4000)] }));   // 5 × 40 punti
    const prova = { iscrittoIl: '2026-12-04', amiche: [], spese, prova: true };
    const m = P.mese(prova, '2026-12-20');
    assert.equal(m.partenza, null);
    assert.equal(m.totale, 10 + 200);
    const b = P.buoni(prova, '2026-12-20');
    assert.equal(b.length, 1); assert.equal(b[0].stato, 'da usare'); assert.equal(b[0].scade, '2027-01-31');
    const altra = P.mese({ ...prova, prova: false }, '2026-12-20');
    assert.equal(altra.totale, 0, 'la stessa tessera senza prova: zero');
  });
});
