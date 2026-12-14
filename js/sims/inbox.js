/* ===== Security Center activity: sort the inbox =====
   All senders and companies are made up for teaching. Red flags are wrapped in
   <span class="rf"> and only highlighted after the student answers. */
const InboxSim = (() => {
  const MSGS = [
    { from: "Coach Rivera", addr: "rivera@lincolnhs.edu", type: "mail", subject: "Practice moved to 4 PM",
      body: "Hi team, the gym is being cleaned after school, so practice starts at 4 PM today instead of 3:30. See you there!",
      truth: "safe", ai: { label: "safe", score: 4 }, flags: [] },
    { from: "BrightBank Security", addr: "alerts@brightbank-secure-login.co", type: "mail", subject: "Your account has been LOCKED",
      body: "We noticed unusual activity. <span class=\"rf\">Verify your password within 24 hours</span> or your account will be closed. <span class=\"rf\">Log in here: brightbank-secure-login.co/verify</span>",
      truth: "scam", ai: { label: "scam", score: 97 }, flags: ["Urgent deadline", "Asks for your password", "Lookalike web address"] },
    { from: "MEGA DEALS", addr: "promo@shopzilla-deals.biz", type: "mail", subject: "🔥🔥 90% OFF SNEAKERS — TODAY ONLY!!!",
      body: "<span class=\"rf\">HUGE SALE!!! Every sneaker 90% off!!!</span> Thousands of styles. <span class=\"rf\">Click to unsubscribe (maybe)</span>",
      truth: "spam", ai: { label: "spam", score: 91 }, flags: ["Too many caps and !!!", "Mass advertising you didn't ask for"] },
    { from: "SwiftShip Delivery", addr: "noreply@swiftship-track.info", type: "message-square", subject: "Text message",
      body: "SwiftShip: Your package could not be delivered. <span class=\"rf\">Pay a $1.99 redelivery fee</span> at <span class=\"rf\">swiftship-track.info/pay</span> to schedule a new date.",
      truth: "scam", ai: { label: "scam", score: 93 }, flags: ["Small fee to steal your card number", "Unknown link in a text"] },
    { from: "Mom", addr: "(saved contact)", type: "message-square", subject: "Text message",
      body: "Running late at work 🙃 can you start the rice for dinner? Love you!",
      truth: "safe", ai: { label: "safe", score: 2 }, flags: [] },
    { from: "Unknown number", addr: "+1 (555) 013-2291", type: "message-square", subject: "Text message",
      body: "Hey it's your cousin Jay, <span class=\"rf\">I got a new number</span>. I'm stuck at the store, <span class=\"rf\">can you buy a $50 gift card and text me the code?</span> <span class=\"rf\">Don't tell anyone</span> pls",
      truth: "scam", ai: { label: "scam", score: 89 }, flags: ["Pretends to be someone you know", "Asks for gift card codes", "Asks you to keep it secret"] },
    { from: "Ms. Patel", addr: "patel@lincolnhs.edu", type: "mail", subject: "URGENT: Field trip form due tomorrow",
      body: "Reminder: the science museum permission form is due tomorrow. Please have a parent sign the paper copy I handed out in class.",
      truth: "safe", ai: { label: "spam", score: 61 }, flags: [],
      aiNote: "The AI got this one wrong! The word \"URGENT\" and a deadline look like scam patterns, but this is a real teacher using the school address, asking for nothing risky. AI filters make mistakes, so check your spam folder sometimes." },
    { from: "SuperVPN", addr: "offers@supervpn-promo.net", type: "mail", subject: "Upgrade now — 3 months FREE!!!",
      body: "<span class=\"rf\">LIMITED OFFER!!!</span> Upgrade to SuperVPN Premium and get 3 months free. <span class=\"rf\">Act now, offer ends soon!!!</span>",
      truth: "spam", ai: { label: "spam", score: 84 }, flags: ["Pushy sales language", "Ad you didn't sign up for"] }
  ];
  const LABEL = { safe: "Safe", spam: "Spam", scam: "Scam" };
  const LICON = { safe: "circle-check", spam: "trash-2", scam: "shield-alert" };

  function mount(el, onDone) {
    let i = 0, score = 0, answered = false;

    el.innerHTML = `
      <div class="ib-top"><span class="ib-count"></span><span class="ib-score"></span></div>
      <div class="ib-msg"></div>
      <div class="ib-choices">
        <button class="ib-btn safe" data-a="safe">${icon("circle-check", 16)} Safe</button>
        <button class="ib-btn spam" data-a="spam">${icon("trash-2", 16)} Spam</button>
        <button class="ib-btn scam" data-a="scam">${icon("shield-alert", 16)} Scam</button>
      </div>
      <div class="ib-key"><b>Spam</b> = annoying junk ads. <b>Scam</b> = tries to steal money or information.</div>
      <div class="ib-result" aria-live="polite"></div>`;

    const msgEl = el.querySelector(".ib-msg"), res = el.querySelector(".ib-result");

    function showMsg() {
      const m = MSGS[i];
      answered = false;
      el.querySelector(".ib-count").textContent = `Message ${i + 1} of ${MSGS.length}`;
      el.querySelector(".ib-score").textContent = `Score: ${score}`;
      msgEl.className = "ib-msg";
      msgEl.innerHTML = `
        <div class="ib-head"><span class="ib-type">${icon(m.type, 18)}</span><div><b>${m.from}</b><small>${m.addr}</small></div></div>
        <div class="ib-subj">${m.subject}</div>
        <p class="ib-body">${m.body}</p>`;
      res.innerHTML = "";
      el.querySelectorAll(".ib-btn").forEach(b => { b.disabled = false; b.className = "ib-btn " + b.dataset.a; });
      el.querySelector(".ib-choices").style.display = "";
    }

    function answer(a) {
      if (answered) return;
      answered = true;
      const m = MSGS[i], right = a === m.truth;
      if (right) score++;
      el.querySelector(".ib-score").textContent = `Score: ${score}`;
      msgEl.classList.add("revealed", m.truth);
      el.querySelectorAll(".ib-btn").forEach(b => {
        b.disabled = true;
        if (b.dataset.a === m.truth) b.classList.add("right");
        else if (b.dataset.a === a) b.classList.add("wrong");
      });
      const aiRight = m.ai.label === m.truth;
      const last = i === MSGS.length - 1;
      res.innerHTML = `
        <div class="ib-verdict ${right ? "good" : "bad"}"><b>${right ? "Correct!" : "Not quite."}</b> This message is <b>${LABEL[m.truth]}</b>.</div>
        <div class="ib-ai ${aiRight ? "" : "miss"}">
          <div class="ib-ai-head">${icon("scan", 16)} AI filter says: <b>${LABEL[m.ai.label]}</b><span class="ib-conf">${m.ai.score}% suspicious</span></div>
          <div class="ib-meter"><div style="width:${m.ai.score}%"></div></div>
          ${m.flags.length ? `<div class="ib-flags">${m.flags.map(f => `<span>${icon("flag", 12)} ${f}</span>`).join("")}</div>` : m.aiNote ? "" : `<p class="ib-clean">No red flags: known sender, normal request, no links or money.</p>`}
          ${m.aiNote ? `<p class="ib-note">${m.aiNote}</p>` : ""}
        </div>
        <button class="btn ib-next">${last ? "See my results" : "Next message"} ${icon("arrow-right", 16)}</button>`;
      res.querySelector(".ib-next").addEventListener("click", () => { if (last) finish(); else { i++; showMsg(); } });
    }

    function finish() {
      const aiScore = MSGS.filter(m => m.ai.label === m.truth).length;
      msgEl.className = "ib-msg";
      msgEl.innerHTML = `
        <div class="ib-final">
          <div><b>${score}/${MSGS.length}</b><span>You</span></div>
          <div><b>${aiScore}/${MSGS.length}</b><span>AI filter</span></div>
        </div>`;
      el.querySelector(".ib-choices").style.display = "none";
      el.querySelector(".ib-key").style.display = "none";
      el.querySelector(".ib-count").textContent = "Inbox sorted!";
      res.innerHTML = `<div class="sim-verdict show"><b>Best results come from AI and people working together.</b> AI filters catch millions of scams by spotting red flags like urgency, strange links, and requests for passwords or money. But they still make mistakes, like flagging Ms. Patel's real email. Knowing the red flags yourself is your last line of defense.</div>`;
      onDone();
    }

    el.querySelectorAll(".ib-btn").forEach(b => b.addEventListener("click", () => answer(b.dataset.a)));
    showMsg();
    return { destroy() {} };
  }

  return { mount };
})();
