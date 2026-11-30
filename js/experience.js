// Sector explorer, AzkaPay product simulation, product-ownership and QA showcases, How I work.
// No dependencies. All data below is illustrative sample data unless it restates the CV.
{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce ? 0 : ms));
  const restartAnim = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const live = (() => { const n = document.createElement('p'); n.className = 'sr-only'; n.setAttribute('aria-live', 'polite'); document.body.append(n); return (t) => { n.textContent = t; }; })();

  // Accessible tab list: click, arrows, Home/End. onSelect(index, tab).
  const tablist = (tabs, onSelect) => {
    const pick = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      if (focus) tabs[i].focus();
      onSelect(i, tabs[i]);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => { if (t.getAttribute('aria-selected') !== 'true') pick(i); });
      t.addEventListener('keydown', (e) => {
        const n = tabs.length;
        const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key];
        if (d) { e.preventDefault(); pick((i + d + n) % n, true); }
        if (e.key === 'Home') { e.preventDefault(); pick(0, true); }
        if (e.key === 'End') { e.preventDefault(); pick(n - 1, true); }
      });
    });
    return pick;
  };
  // Toggle-button group (aria-pressed).
  const pressGroup = (group, onPick) => {
    const btns = $$('button', group);
    btns.forEach((b) => b.addEventListener('click', () => { btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); onPick(b); }));
    return btns;
  };
  const onFirstView = (el, fn) => {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const io = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(el);
  };

  /* ================= Project portfolio: sector explorer ================= */
  const sx = $('#sx');
  if (sx) {
    // --- Gas: service journey ---
    const GAS = {
      read: { nodes: ['read', 'bill-issued'], say: 'Meter reading starts the postpaid cycle: the recorded reading is what the bill is issued from.' },
      bill: { nodes: ['bill-issued', 'pay', 'rcpt'], say: 'Postpaid bill payment: the bill is looked up by account, paid, and a receipt is issued.' },
      card: { nodes: ['c1', 'c2', 'c3', 'c4'], say: 'Prepaid card recharge: credit is paid for and written to the prepaid gas card, which then credits the meter.' },
      inst: { nodes: ['i1', 'i2', 'i3', 'i4'], say: 'Installment payments: the due installment is looked up and collected, and the remaining balance is updated.' },
    };
    const gm = $('#gasmap');
    let gasRun = 0;
    const gasShow = async (key) => {
      const run = ++gasRun; const d = GAS[key];
      $$('.gm-lanes li', gm).forEach((li) => { li.className = ''; });
      $$('.gm-lane', gm).forEach((l) => l.classList.toggle('on', d.nodes.some((n) => $(`[data-n="${n}"]`, l))));
      $('#gmSay').textContent = d.say;
      for (const n of d.nodes) {
        if (run !== gasRun) return;
        const li = $(`[data-n="${n}"]`, gm); li.classList.add('lit');
        await wait(420);
      }
    };
    let gasKey = 'read';
    pressGroup($('.gm-pick', gm), (b) => { gasKey = b.dataset.svc; gasShow(gasKey); });

    // --- Workforce management: work-order flow ---
    const WF = $('#wfm');
    const STAGES = ['Created', 'Assigned', 'In progress', 'Synced', 'Completed'];
    const ORDERS = [
      { id: 'WO-2481', t: 'Meter installation', meter: 'New · EM-•••• 4471', site: 'Block 7 · Unit 12', check: ['Confirm site & customer', 'Install & seal meter', 'Record initial reading', 'Photo evidence'] },
      { id: 'WO-2482', t: 'Meter replacement', meter: 'GM-•••• 1186 → GM-•••• 2203', site: 'Street 14 · No. 9', check: ['Confirm site', 'Final reading of old meter', 'Fit new meter', 'Photo evidence'] },
      { id: 'WO-2483', t: 'Meter operation', meter: 'WM-•••• 5530', site: 'Zone 3 · Line 18', check: ['Confirm site', 'Carry out operation', 'Record reading', 'Photo evidence'] },
    ];
    const wfStage = [0, 2, 4];
    let wo = 0; let wfRun = 0;
    const wfPaint = async (animate) => {
      const run = ++wfRun; const o = ORDERS[wo]; const st = wfStage[wo];
      $$('.wf-orders button', WF).forEach((b, i) => { b.setAttribute('aria-pressed', String(i === wo)); $('.wf-st', b).textContent = STAGES[wfStage[i]]; b.dataset.st = wfStage[i]; });
      $$('.wf-steps button', WF).forEach((b, i) => { b.parentElement.className = i < st ? 'done' : i === st ? 'on' : ''; b.setAttribute('aria-current', i === st ? 'step' : 'false'); });
      WF.style.setProperty('--wp', st / 4);
      $('#wfId').textContent = o.id; $('#wfTitle').textContent = o.t;
      const badge = $('#wfBadge'); badge.textContent = STAGES[st]; badge.dataset.st = st;
      $('#wfMeter').textContent = o.meter; $('#wfSite').textContent = `${o.site} (sample)`;
      $('#wfWho').textContent = st >= 1 ? 'Field technician · Team 2' : 'Not yet assigned';
      const list = $('#wfCheck');
      list.innerHTML = o.check.map((c) => `<li><i aria-hidden="true"></i>${esc(c)}</li>`).join('');
      const items = $$('li', list);
      if (st > 2) items.forEach((li) => li.classList.add('ok'));
      if (st === 2) {
        for (const li of items) { if (!animate) { li.classList.add('ok'); continue; } await wait(380); if (run !== wfRun) return; li.classList.add('ok'); }
      }
      $('#wfNext span').textContent = st === 4 ? 'Start a new order' : `Advance to ${['Field assignment', 'On-site execution', 'Operation update', 'Completion'][st]}`;
      live(`${o.id} ${o.t}: ${STAGES[st]}`);
    };
    $$('.wf-orders button', WF).forEach((b) => b.addEventListener('click', () => { wo = +b.dataset.wo; wfPaint(false); }));
    $$('.wf-steps button', WF).forEach((b) => b.addEventListener('click', () => { wfStage[wo] = +b.dataset.st; wfPaint(true); }));
    $('#wfNext').addEventListener('click', () => { wfStage[wo] = wfStage[wo] === 4 ? 0 : wfStage[wo] + 1; wfPaint(true); });
    $('#wfReset').addEventListener('click', () => { wfStage.splice(0, 3, 0, 2, 4); wo = 0; wfPaint(false); });

    // --- Private sector: compound card recharge ---
    const CP = $('#compound');
    const CPO = {
      pcard: { u: 'var(--c-elec)', smart: false, flow: [['Recharge request', 'from the resident app'], ['Prepaid card recharged', 'electricity credit loaded'], ['Unit meter credited', 'card presented at the meter']], say: 'Prepaid electricity card recharge: the resident recharges the prepaid card from the app, and the credit is loaded into the unit’s electricity meter.' },
      scard: { u: 'var(--c-elec)', smart: true, flow: [['Recharge request', 'from the resident app'], ['Smart card recharged', 'electricity credit loaded'], ['Unit meter credited', 'smart card at the meter']], say: 'Smart electricity card recharge: the same resident journey for compounds that use smart electricity cards.' },
      wcard: { u: 'var(--c-fin)', smart: false, flow: [['Recharge request', 'from the resident app'], ['Water card recharged', 'water credit loaded'], ['Unit meter credited', 'card presented at the meter']], say: 'Water card recharge: the resident recharges the water card from the app, and the credit is loaded into the unit’s water meter.' },
    };
    let cpKey = 'pcard'; let cpRun = 0;
    const cpPaint = async () => {
      const run = ++cpRun; const o = CPO[cpKey];
      CP.style.setProperty('--uc', o.u); CP.dataset.m = o.smart ? 'smart' : 'card';
      const fl = $('#cpFlow');
      fl.innerHTML = o.flow.map(([a, b]) => `<li><b>${esc(a)}</b><small>${esc(b)}</small></li>`).join('');
      $('#cpSay').textContent = o.say;
      restartAnim($('.cp-ping', CP), 'go');
      for (const li of $$('li', fl)) { await wait(380); if (run !== cpRun) return; li.classList.add('lit'); }
    };
    pressGroup($('[aria-label="Card type"]', CP), (b) => { cpKey = b.dataset.o; cpPaint(); });

    // --- Electricity: channel × service ---
    const EX = $('#elecx');
    const ex = { ch: 'mobile', sv: 'recharge' };
    const EXD = {
      recharge: { ttl: 'Meter recharge', big: '200.00', sub: 'Meter 0418 •••• 27', ok: 'Paid', plat: 'Token issued', end: 'Prepaid meter', res: '+ credit', say: 'Meter recharge: the customer pays, the platform issues the recharge, and the prepaid meter is credited.' },
      bill: { ttl: 'Electricity bill', big: '346.80', sub: 'Account 7120 •••• 03', ok: 'Paid', plat: 'Bill settled', end: 'Customer account', res: 'Bill paid', say: 'Bill payment: the bill is looked up, paid through the channel, and settled on the customer’s account.' },
    };
    let exRun = 0;
    const exPaint = async () => {
      const run = ++exRun; const d = EXD[ex.sv];
      EX.dataset.ch = ex.ch; EX.classList.remove('go');
      $('.ex-dev', EX).dataset.ch = ex.ch;
      $('#exDev').textContent = ex.ch === 'mobile' ? 'Mobile app' : 'POS app';
      $('#exTtl').textContent = d.ttl; $('#exBig').textContent = `Amount ${d.big}`; $('#exSub').textContent = d.sub; $('#exOk').textContent = d.ok;
      $('#exPlat').textContent = d.plat; $('#exEnd').textContent = d.end; $('#exRes').textContent = d.res;
      $('#exSay').textContent = `${d.say} Sample values; currency omitted.`;
      await wait(30); if (run !== exRun) return;
      EX.classList.add('go');
    };
    pressGroup($('[aria-label="Channel"]', EX), (b) => { ex.ch = b.dataset.ch; exPaint(); });
    pressGroup($('[aria-label="Service"]', EX), (b) => { ex.sv = b.dataset.sv; exPaint(); });

    // --- Tabs ---
    const START = { gas: () => gasShow(gasKey), wfm: () => wfPaint(true), pvt: cpPaint, elec: exPaint };
    const tabs = $$('.sx-tab', sx);
    const panels = $$('.sx-panel', sx);
    tablist(tabs, (i, tab) => {
      sx.style.setProperty('--sc', `var(--c-${tab.dataset.sec === 'pvt' ? 'util' : tab.dataset.sec})`);
      panels.forEach((p) => {
        const on = p.id === tab.getAttribute('aria-controls');
        p.hidden = !on;
        if (on && !reduce) restartAnim(p, 'enter');
      });
      START[tab.dataset.sec]();
      if (window.matchMedia('(max-width: 900px)').matches) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    });
    // static first paint for every visual (so a non-active panel is never empty), then animate the visible one on view
    wfPaint(false); cpPaint(); exPaint();
    $$('.gm-lanes li', gm).forEach((li) => GAS.read.nodes.includes(li.dataset.n) && li.classList.add('lit'));
    $('#gmSay').textContent = GAS.read.say; $('.gm-lane[data-lane="post"]', gm).classList.add('on');
    onFirstView(sx, () => gasShow(gasKey));
  }

  /* ================= AzkaPay: simulated journey ================= */
  const phone = $('#phone');
  if (phone) {
    const view = $('#phView');
    // Utility categories open on a choice of operation (card recharge or bill), as in the real app.
    const CATS = [
      { id: 'elec', n: 'Electricity', ic: 'i-zap', util: true, prov: { charge: ['Electricity Card Provider A', 'Electricity Card Provider B'], bill: ['Electricity Provider A', 'Electricity Provider B'] } },
      { id: 'water', n: 'Water', ic: 'i-gauge', util: true, prov: { charge: ['Water Card Provider A'], bill: ['Water Company A', 'Water Company B'] } },
      { id: 'gas', n: 'Gas', ic: 'i-flame', util: true, prov: { charge: ['Gas Card Provider A'], bill: ['Gas Company A'] } },
      { id: 'tel', n: 'Telecom & Internet', ic: 'i-tower', prov: { bill: ['Mobile Operator A', 'Internet Provider A', 'Landline Provider A'] }, svc: { 'Mobile Operator A': 'Postpaid mobile bill', 'Internet Provider A': 'Home internet bill', 'Landline Provider A': 'Landline bill' } },
      { id: 'other', n: 'Other services', ic: 'i-receipt', prov: { bill: ['Subscription Biller A'] }, svc: { 'Subscription Biller A': 'Subscription bill' } },
    ];
    const S = { cat: null, op: null, prov: null, ref: '', bill: null, retried: false, txn: null, card: null, amt: 0 };
    const hist = [];
    const money = (v) => `EGP ${v.toFixed(2)}`;
    const ico = (id) => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
    const log = (verb, path, code, note) => {
      const ol = $('#evLog'); const li = document.createElement('li');
      const ok = typeof code === 'number' ? (code < 300 ? 'ok' : 'err') : 'na';
      li.innerHTML = `<span class="v">${esc(verb)}</span> <span class="p">${esc(path)}</span> <b class="${ok}">${esc(code)}</b>${note ? ` <i>${esc(note)}</i>` : ''}`;
      ol.append(li); while (ol.children.length > 7) ol.firstChild.remove();
      if (!reduce) restartAnim(li, 'new');
      return li;
    };
    const settle = (li, code, note) => {
      const b = $('b', li); b.textContent = code; b.className = code < 300 ? 'ok' : 'err';
      const i = $('i', li); if (i) i.textContent = note || ''; else if (note) b.insertAdjacentHTML('afterend', ` <i>${esc(note)}</i>`);
      if (!reduce) restartAnim(li, 'new');
    };
    const OPN = { charge: 'Card recharge', bill: 'Bill payment' };
    const path = () => {
      const p = $('#cmPath'); const util = S.cat && S.cat.util;
      const items = [['Category', S.cat && S.cat.n], [util || !S.cat ? 'Operation' : 'Provider', util ? S.op && OPN[S.op] : S.prov], [util || !S.cat ? 'Provider' : 'Service', util ? S.prov : S.prov && S.cat.svc[S.prov]]];
      $$('li', p).forEach((li, k) => { $('.mono', li).textContent = items[k][0]; $('b', li).textContent = items[k][1] || '—'; li.classList.toggle('on', !!items[k][1]); });
    };
    const billFor = (ref) => {
      const n = [...ref].reduce((a, c) => a + +c, 0);
      const amount = 120 + ((n * 37) % 460) + (+ref.slice(-2)) / 100;
      return { amount: Math.round(amount * 100) / 100, name: 'A•••• M••••', period: 'October 2026', due: '25 Nov 2026' };
    };
    const feeFor = (a) => Math.max(2.5, Math.round(a * 0.01 * 100) / 100);
    const svcName = () => (S.cat.util ? `${S.cat.n} ${S.op === 'charge' ? 'card recharge' : 'bill'}` : S.cat.svc[S.prov]);

    const SCREENS = {
      home() {
        return `<div class="scr-h"><span class="mono">Pay &amp; recharge</span><h4 tabindex="-1">What would you like to do?</h4></div>
          <div class="cat-grid">${CATS.map((c, i) => `<button type="button" class="cat-b" data-i="${i}">${ico(c.ic)}<span>${esc(c.n)}</span></button>`).join('')}</div>
          <p class="scr-note mono">Sample catalogue for this simulation</p>`;
      },
      ops() {
        return `<div class="scr-h"><span class="mono">${esc(S.cat.n)}</span><h4 tabindex="-1">Choose the operation</h4></div>
          <ul class="lst">
            <li><button type="button" class="row-b op-b" data-op="charge">${ico('i-nfc')}<span>Card recharge<small>Recharge your prepaid card over NFC</small></span>${ico('i-arrow-right')}</button></li>
            <li><button type="button" class="row-b op-b" data-op="bill">${ico('i-receipt')}<span>Bill payment<small>Inquire and pay a bill</small></span>${ico('i-arrow-right')}</button></li>
          </ul>`;
      },
      providers() {
        const list = S.cat.prov[S.op || 'bill'];
        return `<div class="scr-h"><span class="mono">${esc(S.cat.util ? `${S.cat.n} · ${OPN[S.op]}` : S.cat.n)}</span><h4 tabindex="-1">Choose a provider</h4></div>
          <ul class="lst">${list.map((p, i) => `<li><button type="button" class="row-b" data-i="${i}"><span class="av">${esc(p[0])}</span><span>${esc(p)}<small>${S.cat.util ? OPN[S.op] : esc(S.cat.svc[p])}</small></span>${ico('i-arrow-right')}</button></li>`).join('')}</ul>
          <p class="scr-note mono">Sample providers · not real billers</p>`;
      },
      input(err) {
        return `<div class="scr-h"><span class="mono">${esc(S.prov)}</span><h4 tabindex="-1">Enter your reference</h4></div>
          <form class="ref-f" novalidate>
            <label for="refIn">Customer reference number</label>
            <input id="refIn" class="mono" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="8 digits" value="${esc(S.ref)}" aria-describedby="refHelp" ${err ? 'aria-invalid="true"' : ''}>
            <p id="refHelp" class="${err ? 'f-err' : 'f-help'}">${err ? esc(err) : 'Use one of the sample references shown beside the phone.'}</p>
            <div class="chips">${['30418277', '30415555', '30410000', '30419999'].map((r) => `<button type="button" class="chip-b mono" data-ref="${r}">${r}</button>`).join('')}</div>
            <button type="submit" class="ph-cta">Inquire bill</button>
          </form>`;
      },
      nfc() {
        return `<div class="scr-h"><span class="mono">${esc(S.prov)}</span><h4 tabindex="-1">Hold your card to the phone</h4></div>
          <div class="nfc-pad" aria-hidden="true"><span class="nfc-card"><i></i>${ico('i-nfc')}</span><span class="nfc-ring"></span></div>
          <p class="scr-p">Place the prepaid card on the back of the phone and keep it there until the card is read.</p>
          <button type="button" class="ph-cta" data-go="tap">Simulate card tap</button>`;
      },
      card(err) {
        const c = S.card;
        return `<div class="scr-h"><span class="mono">Card read</span><h4 tabindex="-1">How much to recharge?</h4></div>
          <dl class="kv"><div><dt>Card</dt><dd class="mono">${c.no}</dd></div><div><dt>Service</dt><dd>${esc(S.cat.n)}</dd></div><div><dt>Current credit <small>(sample)</small></dt><dd>${money(c.credit)}</dd></div></dl>
          <form class="ref-f" novalidate>
            <label for="amtIn">Recharge amount (EGP)</label>
            <input id="amtIn" class="mono" inputmode="numeric" autocomplete="off" maxlength="5" placeholder="10 – 5000" value="${S.amt || ''}" aria-describedby="amtHelp" ${err ? 'aria-invalid="true"' : ''}>
            <p id="amtHelp" class="${err ? 'f-err' : 'f-help'}">${err ? esc(err) : 'Between EGP 10 and EGP 5,000 in this simulation.'}</p>
            <div class="chips">${[50, 100, 200].map((a) => `<button type="button" class="chip-b mono" data-amt="${a}">${a}</button>`).join('')}</div>
            <button type="submit" class="ph-cta">Continue</button>
          </form>`;
      },
      loading(label) {
        return `<div class="scr-h"><span class="mono">${esc(S.prov || '')}</span><h4 tabindex="-1">${esc(label)}</h4></div>
          <div class="skel" aria-hidden="true"><i></i><i></i><i></i><i class="w"></i></div>
          <div class="spin-row"><span class="spinner" aria-hidden="true"></span><span class="mono">${esc(label)}</span></div>`;
      },
      bill() {
        const b = S.bill;
        return `<div class="scr-h"><span class="mono ok-t">Bill found</span><h4 tabindex="-1">${money(b.amount)}</h4></div>
          <dl class="kv"><div><dt>Customer</dt><dd>${b.name}</dd></div><div><dt>Reference</dt><dd class="mono">${esc(S.ref)}</dd></div><div><dt>Service</dt><dd>${esc(svcName())}</dd></div><div><dt>Period</dt><dd>${b.period}</dd></div><div><dt>Due date</dt><dd>${b.due}</dd></div></dl>
          <button type="button" class="ph-cta" data-go="summary">Continue to payment</button>`;
      },
      summary() {
        const a = S.op === 'charge' ? S.amt : S.bill.amount; const fee = feeFor(a);
        return `<div class="scr-h"><span class="mono">Review</span><h4 tabindex="-1">Payment summary</h4></div>
          <dl class="kv"><div><dt>Provider</dt><dd>${esc(S.prov)}</dd></div><div><dt>${S.op === 'charge' ? 'Recharge amount' : 'Bill amount'}</dt><dd>${money(a)}</dd></div><div><dt>Service fee <small>(sample)</small></dt><dd>${money(fee)}</dd></div><div class="tot"><dt>Total</dt><dd>${money(a + fee)}</dd></div><div><dt>Pay from</dt><dd>Sample payment method</dd></div></dl>
          <button type="button" class="ph-cta" data-go="pay">Confirm &amp; pay ${money(a + fee)}</button>`;
      },
      success() {
        const charge = S.op === 'charge'; const a = charge ? S.amt : S.bill.amount; const fee = feeFor(a); const t = S.txn;
        return `<div class="done-h"><svg class="tick" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><h4 tabindex="-1">${charge ? 'Card recharged' : 'Payment successful'}</h4><span class="mono">Simulated transaction · no real payment</span></div>
          <div class="rcpt"><div class="rc-in">
            <p class="rc-t mono">RECEIPT · SIMULATION</p>
            <dl class="kv mono"><div><dt>Txn ref</dt><dd>${t.id}</dd></div><div><dt>Date</dt><dd>${t.at}</dd></div><div><dt>Provider</dt><dd>${esc(S.prov)}</dd></div><div><dt>Service</dt><dd>${esc(svcName())}</dd></div><div><dt>${charge ? 'Card' : 'Reference'}</dt><dd>${charge ? S.card.no : esc(S.ref)}</dd></div><div><dt>Amount</dt><dd>${money(a)}</dd></div><div><dt>Fee</dt><dd>${money(fee)}</dd></div><div class="tot"><dt>Total</dt><dd>${money(a + fee)}</dd></div><div><dt>Status</dt><dd class="ok-t">${charge ? 'CARD CREDITED' : 'PAID'}</dd></div></dl>
          </div></div>
          <button type="button" class="ph-cta" data-go="restart">Start a new operation</button>`;
      },
      payfail() {
        return `<div class="done-h bad"><svg class="cross" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M18 18l16 16M34 18L18 34"/></svg><h4 tabindex="-1">Payment declined</h4><span class="mono">Code 402 · DECLINED (simulated)</span></div>
          <p class="scr-p">The provider rejected this payment. No amount was deducted, and no receipt was issued.</p>
          <div class="btn2"><button type="button" class="ph-cta" data-go="summary">Try again</button><button type="button" class="ph-ghost" data-go="restart">Start over</button></div>`;
      },
      inqfail(kind) {
        const nf = kind === 'notfound';
        return `<div class="done-h warn"><svg class="cross" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M26 15v14M26 36v1"/></svg><h4 tabindex="-1">${nf ? 'No outstanding bill' : 'Provider not responding'}</h4><span class="mono">${nf ? 'Code 404 · BILL_NOT_FOUND' : 'Code 504 · PROVIDER_TIMEOUT'} (simulated)</span></div>
          <p class="scr-p">${nf ? 'There is no bill to pay for this reference. Check the number, or try another sample.' : 'The provider did not answer in time. Nothing was charged; you can retry the inquiry.'}</p>
          <div class="btn2">${nf ? '<button type="button" class="ph-cta" data-go="input">Change reference</button>' : '<button type="button" class="ph-cta" data-go="retry">Retry inquiry</button>'}<button type="button" class="ph-ghost" data-go="restart">Start over</button></div>`;
      },
    };
    const STEP = { home: 0, ops: 1, providers: 2, input: 3, nfc: 3, card: 4, loading: 4, bill: 4, inqfail: 4, summary: 5, success: 6, payfail: 6 };
    const NOPUSH = ['loading', 'inqfail', 'payfail'];
    let cur = 'home'; let busy = 0;
    const show = (name, arg, dir = 1, push = true) => {
      if (push && cur !== name && !NOPUSH.includes(cur)) hist.push(cur);
      cur = name;
      phone.dataset.screen = name; phone.style.setProperty('--st', STEP[name] / 6);
      view.innerHTML = `<div class="scr ${dir > 0 ? 'fwd' : 'bwd'}">${SCREENS[name](arg)}</div>`;
      view.scrollTop = 0;
      $('#phBack').hidden = ['home', 'loading', 'success'].includes(name);
      path();
      const h = $('h4', view); if (h && document.activeElement && phone.contains(document.activeElement)) h.focus({ preventScroll: true });
      live(`AzkaPay simulation: ${h ? h.textContent : name}`);
      bind(name);
    };
    const restart = () => { Object.assign(S, { cat: null, op: null, prov: null, ref: '', bill: null, retried: false, card: null, amt: 0 }); hist.length = 0; busy++; show('home', null, -1, false); };
    const inquire = async () => {
      const run = ++busy;
      show('loading', 'Inquiring with provider…');
      const pend = log('POST', '/bills/inquiry', '…', `ref ${S.ref}`);
      await wait(1100); if (run !== busy) return;
      if (S.ref === '30410000') { settle(pend, 404, 'BILL_NOT_FOUND'); show('inqfail', 'notfound', 1, false); return; }
      if (S.ref === '30419999' && !S.retried) { settle(pend, 504, 'PROVIDER_TIMEOUT'); show('inqfail', 'timeout', 1, false); return; }
      S.bill = billFor(S.ref);
      settle(pend, 200, money(S.bill.amount));
      show('bill', null, 1, false);
    };
    const readCard = async () => {
      const run = ++busy;
      show('loading', 'Reading card…');
      const pend = log('NFC', 'read card', '…');
      await wait(1000); if (run !== busy) return;
      S.card = { no: `•••• •••• ${String(4100 + (S.cat.id.length * 37)).slice(-4)}`, credit: 18.4 + S.cat.id.length * 3 };
      settle(pend, 200, `card ${S.card.no.slice(-4)}`);
      show('card', null, 1, false);
    };
    const pay = async () => {
      const run = ++busy; const charge = S.op === 'charge';
      const a = charge ? S.amt : S.bill.amount;
      show('loading', 'Processing payment…');
      const pend = log('POST', '/payments', '…', money(a + feeFor(a)));
      await wait(1300); if (run !== busy) return;
      if (!charge && S.ref === '30415555') { settle(pend, 402, 'DECLINED'); show('payfail', null, 1, false); return; }
      const d = new Date();
      S.txn = { id: `TX-${(S.ref || '0000').slice(-4)}${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}`, at: d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) };
      settle(pend, 200, `PAID · ${S.txn.id}`);
      if (charge) {
        show('loading', 'Writing credit to the card…');
        const w = log('NFC', 'write card', '…');
        await wait(1100); if (run !== busy) return;
        settle(w, 200, `+ ${money(S.amt)}`);
      }
      show('success', null, 1, false);
    };
    const bind = (name) => {
      const go = (g) => {
        if (g === 'summary') show('summary');
        if (g === 'pay') pay();
        if (g === 'restart') restart();
        if (g === 'input') { while (hist.length && hist[hist.length - 1] !== 'providers') hist.pop(); show('input', null, -1, false); }
        if (g === 'retry') { S.retried = true; inquire(); }
        if (g === 'tap') readCard();
      };
      $$('[data-go]', view).forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
      if (name === 'home') $$('.cat-b', view).forEach((b) => b.addEventListener('click', () => {
        S.cat = CATS[+b.dataset.i]; S.op = S.cat.util ? null : 'bill'; S.prov = null;
        log('GET', `/catalog/services?category=${S.cat.id}`, 200);
        show(S.cat.util ? 'ops' : 'providers');
      }));
      if (name === 'ops') $$('.op-b', view).forEach((b) => b.addEventListener('click', () => { S.op = b.dataset.op; S.prov = null; log('GET', `/catalog/providers?op=${S.op}`, 200); show('providers'); }));
      if (name === 'providers') $$('.row-b', view).forEach((b) => b.addEventListener('click', () => { S.prov = S.cat.prov[S.op][+b.dataset.i]; S.retried = false; S.ref = ''; show(S.op === 'charge' ? 'nfc' : 'input'); }));
      if (name === 'input' || name === 'card') {
        const f = $('form', view); const inp = $('input', view);
        inp.addEventListener('input', () => { inp.value = inp.value.replace(/\D/g, ''); });
        $$('.chip-b', view).forEach((c) => c.addEventListener('click', () => { inp.value = c.dataset.ref || c.dataset.amt; inp.focus(); }));
        f.addEventListener('submit', (e) => {
          e.preventDefault();
          const fail = (msg) => { log('—', 'client validation', 'blocked', 'no request sent'); show(name, msg, 1, false); const i2 = $('input', view); i2.focus(); restartAnim(i2, 'shake'); };
          if (name === 'input') {
            S.ref = inp.value.trim();
            if (!/^\d{8}$/.test(S.ref)) { fail(S.ref ? 'Reference must be exactly 8 digits.' : 'Enter your 8-digit reference number.'); return; }
            S.retried = false; inquire();
          } else {
            const v = +inp.value; S.amt = v || 0;
            if (!v || v < 10 || v > 5000) { fail(v ? 'Enter an amount between 10 and 5,000.' : 'Enter the recharge amount.'); return; }
            show('summary');
          }
        });
      }
    };
    $('#phBack').addEventListener('click', () => {
      busy++;
      const prev = hist.pop() || 'home';
      if (prev === 'home') { S.cat = null; S.op = null; S.prov = null; }
      if (prev === 'ops') { S.op = null; S.prov = null; }
      if (prev === 'providers') { S.prov = null; }
      show(prev, null, -1, false);
    });
    log('GET', '/catalog/categories', 200);
    show('home', null, 1, false);
  }

  /* ================= AzkaPay: quality engineering scenarios ================= */
  const qxList = $('.qx-list');
  if (qxList) {
    const J = (o) => JSON.stringify(o, null, 2);
    const QX = [
      { id: 'TC-PAY-01', t: 'Successful bill payment', k: 'Payment', pre: 'A valid reference with an outstanding bill; inquiry already returned the amount.', steps: ['Submit an inquiry for the reference', 'Confirm the summary', 'Pay'], exp: ['Response 200 with status PAID', 'Charged total = bill amount + fee', 'A receipt number is returned', 'Receipt fields match the transaction'], ep: 'POST /payments', code: 200,
        req: { inquiryId: 'inq_8F21', amount: 412.5, fee: 4.13, total: 416.63, currency: 'EGP', idempotencyKey: 'c5b1-…-77e0' }, res: { transactionId: 'TX-82771042', status: 'PAID', total: 416.63, receiptNo: 'R-004127' } },
      { id: 'TC-PAY-02', t: 'Declined payment', k: 'Payment', pre: 'Inquiry succeeded; the provider will reject the payment.', steps: ['Confirm the summary', 'Pay', 'Observe the result screen'], exp: ['Response 402 with status DECLINED', 'No receipt is issued', 'No balance is deducted', 'The customer can retry or start over'], ep: 'POST /payments', code: 402,
        req: { inquiryId: 'inq_8F35', amount: 268.4, fee: 2.68, total: 271.08, currency: 'EGP', idempotencyKey: '9a03-…-1c4d' }, res: { status: 'DECLINED', reason: 'PROVIDER_REJECTED', charged: false } },
      { id: 'TC-VAL-01', t: 'Input validation', k: 'Validation', pre: 'Reference must be exactly 8 digits.', steps: ['Enter a 4-digit reference', 'Submit the inquiry'], exp: ['The app blocks the request and shows an inline message', 'If sent anyway, the API returns 400 VALIDATION_ERROR', 'The error names the invalid field', 'No inquiry is created'], ep: 'POST /bills/inquiry', code: 400,
        req: { providerId: 'ELEC-A', serviceId: 'monthly-bill', customerRef: '3041' }, res: { error: { code: 'VALIDATION_ERROR', field: 'customerRef', message: 'must be exactly 8 digits' } } },
      { id: 'TC-STS-01', t: 'Transaction status handling', k: 'Status', pre: 'The payment response came back PENDING.', steps: ['Pay', 'Receive PENDING', 'Query the transaction status'], exp: ['PENDING is not shown as success', 'The status is queried until final', 'Final status PAID is reflected in the app', 'The receipt appears only after PAID'], ep: 'GET /payments/TX-82771043/status', code: 200,
        req: null, res: { transactionId: 'TX-82771043', status: 'PAID', history: ['PENDING', 'PAID'] } },
      { id: 'TC-ERR-01', t: 'Provider timeout & recovery', k: 'Error handling', pre: 'The provider does not answer the inquiry in time.', steps: ['Submit an inquiry', 'Receive a timeout', 'Retry the inquiry'], exp: ['Response 504 PROVIDER_TIMEOUT is handled, not a crash', 'A clear message is shown; nothing is charged', 'Retry is offered', 'The retry returns the bill normally'], ep: 'POST /bills/inquiry', code: 504,
        req: { providerId: 'ELEC-A', serviceId: 'monthly-bill', customerRef: '30419999' }, res: { error: { code: 'PROVIDER_TIMEOUT', retryable: true }, requestId: 'req_4KD2' } },
      { id: 'TC-DUP-01', t: 'Duplicate transaction', k: 'Duplicate', pre: 'A payment was already accepted with this idempotency key.', steps: ['Pay', 'Resubmit the same request (double tap or network retry)'], exp: ['Response 409 DUPLICATE_TRANSACTION', 'The original transactionId is returned', 'The customer is charged once', 'Only one receipt exists'], ep: 'POST /payments', code: 409,
        req: { inquiryId: 'inq_8F21', total: 416.63, currency: 'EGP', idempotencyKey: 'c5b1-…-77e0' }, res: { error: { code: 'DUPLICATE_TRANSACTION' }, transactionId: 'TX-82771042' } },
    ];
    const paintJ = (o) => o ? J(o).split('\n').map((ln, i) => `<span class="jl" style="--l:${i}">${esc(ln).replace(/"([^"]*)"(\s*:)?/g, (m, s, c) => (c ? `<b class="k">"${s}"</b>${c}` : `<b class="s">"${s}"</b>`)).replace(/(:\s*)(-?\d[\d.]*)/g, '$1<b class="n">$2</b>').replace(/\b(true|false|null)\b/g, '<b class="bool">$1</b>')}</span>`).join('\n') : '<span class="jl muted">(no body: GET request)</span>';
    qxList.innerHTML = QX.map((q, i) => `<button type="button" role="tab" id="qxt-${i}" aria-controls="qxCase" aria-selected="${i === 0}" ${i ? 'tabindex="-1"' : ''}><span class="mono">${q.id}</span><b>${esc(q.t)}</b><i class="mono" data-r>Not run</i></button>`).join('');
    const tabs = $$('[role=tab]', qxList);
    let qi = 0; let run = 0; const results = {};
    const paint = (i) => {
      qi = i; run++; const q = QX[i];
      $('#qxCase').innerHTML = `<header><span class="mono">${q.id} · ${esc(q.k)}</span><h4>${esc(q.t)}</h4></header>
        <dl class="qx-dl"><div><dt class="mono">Precondition</dt><dd>${esc(q.pre)}</dd></div><div><dt class="mono">Steps</dt><dd><ol>${q.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></dd></div></dl>
        <table class="qx-t"><thead><tr><th scope="col" class="mono">Expected result</th><th scope="col" class="mono">Actual (simulated)</th></tr></thead><tbody>${q.exp.map((e) => `<tr><td>${esc(e)}</td><td class="act mono" data-a>—</td></tr>`).join('')}</tbody></table>`;
      $('#qxEp').textContent = q.ep;
      $('#qxReq').innerHTML = paintJ(q.req);
      $('#qxRes').innerHTML = '<span class="jl muted">Run the test to see the response</span>';
      const c = $('#qxCode'); c.textContent = '—'; c.dataset.s = '';
      $('#qxStatus').textContent = results[i] ? 'Passed earlier · run again' : 'Not run';
      $('.qx-main').dataset.state = 'idle';
    };
    const exec = async () => {
      const my = ++run; const q = QX[qi]; const main = $('.qx-main');
      main.dataset.state = 'run'; $('#qxStatus').textContent = 'Sending request…';
      $$('[data-a]').forEach((td) => { td.textContent = '—'; td.className = 'act mono'; });
      await wait(700); if (my !== run) return;
      const c = $('#qxCode'); c.textContent = q.code; c.dataset.s = q.code < 300 ? 'ok' : 'err';
      $('#qxRes').innerHTML = paintJ(q.res); if (!reduce) restartAnim($('#qxRes'), 'enter');
      $('#qxStatus').textContent = 'Checking assertions…';
      for (const td of $$('[data-a]')) { await wait(320); if (my !== run) return; td.textContent = 'As expected'; td.classList.add('pass'); }
      results[qi] = true; main.dataset.state = 'done';
      $('#qxStatus').textContent = `Passed · ${q.exp.length}/${q.exp.length} checks (simulated)`;
      const r = $('[data-r]', tabs[qi]); r.textContent = 'Passed'; r.classList.add('pass');
      live(`${q.id} passed in simulation: ${q.exp.length} of ${q.exp.length} checks`);
    };
    tablist(tabs, (i) => paint(i));
    $('#qxRun').addEventListener('click', exec);
    paint(0);
  }

  /* ================= How I work: two connected workflows ================= */
  const dw = $('#dw');
  if (dw) {
    // Content restates the CV; "pair" links each step to the steps it works with on the other track.
    const D = {
      'po-1': { t: 'Business understanding', what: 'Understand the business need, the people the product serves and the operational context before scope is set.', acts: ['Stakeholder conversations', 'Requirements discovery', 'Input to the product roadmap'], pair: [], why: 'Quality starts here too: risky journeys such as payments, integrations and field devices are noted before anything is specified.' },
      'po-2': { t: 'Requirements analysis', what: 'Turn business needs into clear, agreed requirements and resolve the open questions.', acts: ['Requirements elicitation', 'Scope clarification', 'Edge-case discussion with stakeholders'], pair: ['qe-1'], why: 'Each requirement is reviewed for testability and missing edge cases while it is still cheap to change.' },
      'po-3': { t: 'Backlog management', what: 'Keep one ordered, visible product backlog that development and QA work from.', acts: ['Create and refine backlog items', 'Keep items ready for delivery', 'Capture post-release improvements'], pair: ['qe-1'], why: 'Backlog items carry what is needed to test them, so QA is not guessing at intent.' },
      'po-4': { t: 'Prioritisation', what: 'Decide what is delivered first, and plan releases around it.', acts: ['Backlog prioritisation', 'Roadmap development', 'Release planning'], pair: ['qe-2'], why: 'Test effort and risk are part of deciding what fits in a release.' },
      'po-5': { t: 'User stories', what: 'Write user stories that describe the behaviour from the user’s point of view.', acts: ['User stories for each backlog item', 'Shared language for product, development and QA'], pair: ['qe-3'], why: 'Stories become the starting point for test scenarios.' },
      'po-6': { t: 'Acceptance criteria', what: 'Define testable acceptance criteria that state exactly when a story is done.', acts: ['Testable acceptance criteria', 'Expected behaviour and scope', 'Edge cases made explicit'], pair: ['qe-3'], why: 'Acceptance criteria and test scenarios are two views of the same agreement.' },
      'po-7': { t: 'Sprint collaboration', what: 'Work with the development and QA teams through the sprint (Agile/Scrum) so the build matches the intent.', acts: ['Coordinate cross-functional teams', 'Answer requirement questions as they arise', 'Keep development and QA aligned'], pair: ['qe-4', 'qe-5', 'qe-6', 'qe-7', 'qe-8'], why: 'Testing runs inside the sprint; defects found there go back through the same backlog.' },
      'po-8': { t: 'Product validation', what: 'Confirm with the business that the product does what it needs to, and support the release decision.', acts: ['UAT coordination', 'Release-readiness assessment', 'Post-release improvements'], pair: ['qe-9', 'qe-10'], why: 'UAT and release validation provide the evidence the decision rests on.' },
      'qe-1': { t: 'Requirement review', what: 'Review requirements and stories for clarity, testability and missing edge cases before development starts.', acts: ['Requirement validation', 'Edge-case analysis', 'Business-workflow verification'], pair: ['po-2', 'po-3'], why: 'A gap found in review costs far less than a defect found after release.' },
      'qe-2': { t: 'Test planning', what: 'Plan what will be tested, where and how, for the scope that has been prioritised.', acts: ['Test scope and approach', 'Devices, environments and test data', 'Regression scope'], pair: ['po-4'], why: 'The plan follows the priorities, so the riskiest work gets the most attention.' },
      'qe-3': { t: 'Test scenario design', what: 'Design test cases and scenarios from the user stories and acceptance criteria.', acts: ['Test case design', 'Positive and negative scenarios', 'Payment and transaction edge cases'], pair: ['po-5', 'po-6'], why: 'Every acceptance criterion has a scenario that proves it.' },
      'qe-4': { t: 'Functional testing', what: 'Verify features across mobile applications (Android and iOS), POS terminals and kiosk workflows.', acts: ['Functional and smoke testing', 'POS terminal testing: PAX, PAX Pro, Telpo, Sunmi', 'Cross-browser testing where relevant'], pair: ['po-7'], why: 'Results feed straight back into the sprint.' },
      'qe-5': { t: 'API testing', what: 'Test the APIs behind the product: requests, responses, validation and error handling.', acts: ['API testing with Postman', 'Data validation and error handling', 'SQL database validation'], pair: ['po-7'], why: 'Many payment issues are visible in the API before they reach the screen.' },
      'qe-6': { t: 'Integration testing', what: 'Check that the product works correctly with the systems it depends on.', acts: ['Service-catalogue and payment integrations', 'Terminal-to-backend connectivity', 'Transaction accuracy, commissions and receipts'], pair: ['po-7'], why: 'Integrations are where business rules meet external systems.' },
      'qe-7': { t: 'Defect reporting', what: 'Log, track and re-test defects through their full lifecycle.', acts: ['Clear, reproducible defect reports', 'Defect lifecycle management', 'Re-testing fixes'], pair: ['po-7'], why: 'Defects go back to the backlog and are prioritised like any other work.' },
      'qe-8': { t: 'Regression testing', what: 'Make sure changes have not broken what already worked.', acts: ['Regression runs before release', 'Smoke checks on each build'], pair: ['po-7', 'po-8'], why: 'Regression results are part of the release decision.' },
      'qe-9': { t: 'UAT support', what: 'Support user acceptance testing with the business.', acts: ['UAT scenarios and support', 'Re-testing issues raised in UAT'], pair: ['po-8'], why: 'UAT is where the business confirms the product meets its needs.' },
      'qe-10': { t: 'Release validation', what: 'Confirm the release is ready: the scope delivered, tested and accepted.', acts: ['Release-readiness checks', 'Final smoke and regression checks'], pair: ['po-8'], why: 'The release decision rests on this evidence.' },
    };
    const tabs = $$('[role=tab]', dw);
    const label = (k) => `${k.startsWith('po') ? 'Product ownership' : 'Quality engineering'} · ${k.split('-')[1].padStart(2, '0')}`;
    const panel = $('#dwPanel');
    const paint = (k) => {
      const d = D[k];
      tabs.forEach((t) => { const on = t.dataset.k === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; t.classList.toggle('pair', d.pair.includes(t.dataset.k)); });
      dw.dataset.sel = k.split('-')[0];
      panel.setAttribute('aria-labelledby', k);
      $('#dwTk').textContent = label(k);
      $('#dwTitle').textContent = d.t; $('#dwWhat').textContent = d.what;
      $('#dwActs').innerHTML = d.acts.map((a) => `<li>${esc(a)}</li>`).join('');
      $('#dwPairK').textContent = k.startsWith('po') ? 'Works with, in quality engineering' : 'Works with, in product ownership';
      $('#dwPair').innerHTML = d.pair.length ? d.pair.map((p) => `<li><button type="button" data-k="${p}"><span class="mono">${label(p).split(' · ')[1]}</span>${esc(D[p].t)}</button></li>`).join('') : '<li class="none">Early risk notes, ahead of formal review</li>';
      $$('#dwPair button').forEach((b) => b.addEventListener('click', () => { paint(b.dataset.k); $(`[role=tab][data-k="${b.dataset.k}"]`, dw).focus(); }));
      $('#dwWhy').textContent = d.why;
      if (!reduce) restartAnim(panel, 'enter');
    };
    // arrow keys move within a track; up/down switch tracks
    $$('.dw-row', dw).forEach((row) => {
      const ts = $$('[role=tab]', row);
      ts.forEach((t, i) => {
        t.addEventListener('click', () => paint(t.dataset.k));
        t.addEventListener('keydown', (e) => {
          let n = null;
          if (e.key === 'ArrowRight') n = ts[(i + 1) % ts.length];
          if (e.key === 'ArrowLeft') n = ts[(i - 1 + ts.length) % ts.length];
          if (e.key === 'Home') n = ts[0];
          if (e.key === 'End') n = ts[ts.length - 1];
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { const p = D[t.dataset.k].pair[0]; if (p) n = $(`[role=tab][data-k="${p}"]`, dw); }
          if (n) { e.preventDefault(); paint(n.dataset.k); n.focus(); }
        });
      });
    });
    paint('po-1');
  }
}
