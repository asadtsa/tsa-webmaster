/* ===== Learning Center: the three required TSA sections ===== */
const LearningCenter = (() => {
  const SECTIONS = [
    {
      id: "fundamentals", name: "AI Fundamentals", icon: "brain", color: "#5b9cff",
      intro: "What AI is, how it learns, and the main types of AI you'll meet in the real world.",
      topics: [
        { t: "What is AI?", d: "Artificial intelligence is technology that lets computers do tasks that normally need human thinking: recognizing images, understanding language, making predictions, and making decisions. Most AI today is <b>narrow AI</b>, built to do one kind of task very well.", loc: "city" },
        { t: "Data: the fuel of AI", d: "AI learns from <b>data</b>: numbers, text, images, or sensor readings. More (and better) data usually means a smarter AI. Bad or one-sided data leads to bad or unfair results.", loc: "city" },
        { t: "Machine learning", d: "Instead of following rules a person wrote, a <b>machine learning</b> system finds patterns in examples. It makes a guess, checks how wrong it was, and adjusts, over and over, until it gets good at the task.", loc: "city" },
        { t: "Supervised learning", d: "The AI trains on <b>labeled examples</b>, like X-rays marked \"healthy\" or \"pneumonia.\" Once it has learned the patterns, it can label new examples it has never seen.", loc: "hospital" },
        { t: "Neural networks", d: "A <b>neural network</b> is made of layers of simple math units loosely inspired by brain cells. Early layers detect simple features (edges), and deeper layers combine them into complex ideas (a face, a tumor, a word).", loc: "hospital" },
        { t: "Generative AI", d: "<b>Generative AI</b> creates new content: text, images, music, or code. Chatbots run on <b>large language models</b> that predict the next word, one piece at a time, based on patterns from huge amounts of text.", loc: "school" },
        { t: "Computer vision", d: "AI that understands images and video. It powers face unlock, self-checkout cameras, and farm machines that can tell a weed from a crop.", loc: "farm" },
        { t: "Classification & anomaly detection", d: "<b>Classification</b> sorts things into groups (spam vs. not spam). <b>Anomaly detection</b> learns what's normal and flags anything unusual, like a strange charge on a bank card.", loc: "security" }
      ],
      check: [
        { q: "Which best describes machine learning?", o: ["A computer following rules a person typed in", "A computer learning patterns from data", "A robot that looks like a human", "A very fast calculator"], a: 1 },
        { q: "A chatbot writing a poem is an example of…", o: ["Anomaly detection", "Computer vision", "Generative AI", "A spreadsheet"], a: 2 },
        { q: "What is a neural network?", o: ["Layers of simple math units loosely inspired by the brain", "A group of connected computers in an office", "A type of internet cable", "A social media app"], a: 0 }
      ]
    },
    {
      id: "tools", name: "AI Tools & Techniques", icon: "wrench", color: "#e6b740",
      intro: "The AI tools people use every day, and the skills to use them well for school, research, and work.",
      topics: [
        { t: "Common AI tools", d: "<b>Chatbots</b> answer questions and help write. <b>Image generators</b> make pictures from text. <b>Translation tools</b> convert languages. <b>Study apps</b> adapt practice to your level. <b>Voice assistants</b> follow spoken commands.", loc: "school" },
        { t: "Prompt engineering", d: "Get better answers by giving the AI a <b>Role</b> (who to act as), a <b>Task</b> (what to do), <b>Context</b> (what you know and need), and a <b>Format</b> (how the answer should look). If the first answer isn't right, refine your prompt and try again.", loc: "school" },
        { t: "Using AI for research", d: "AI is great for <b>brainstorming</b> topics, explaining hard ideas simply, and suggesting search terms. But always find and read the <b>real sources</b> yourself. Never cite a chatbot's claim without checking it.", loc: "school" },
        { t: "AI as a study partner", d: "Ask AI to <b>quiz you</b> on your notes, explain a concept another way, or give feedback on a draft you wrote. Let it support your thinking, not replace it.", loc: "school" },
        { t: "Confidence scores", d: "Many AI tools give a <b>probability</b>, not a yes-or-no answer. People choose the cutoff: a lower cutoff catches more but causes more false alarms. Humans should stay in charge of important decisions.", loc: "hospital" },
        { t: "Predictions from data", d: "AI combines live data (sensors, weather forecasts) with past patterns to <b>predict</b> what happens next, like when crops need water or when traffic will jam.", loc: "farm" }
      ],
      check: [
        { q: "Which four parts make a strong prompt?", o: ["Role, Task, Context, Format", "Name, Date, Title, Page", "Hello, Please, Thanks, Bye", "Bold, Italic, Underline, Color"], a: 0 },
        { q: "An AI gives you a statistic for your report. What should you do next?", o: ["Copy it straight in", "Ask the AI if it's sure", "Find a reliable source that confirms it, and cite that source", "Make the number bigger"], a: 2 },
        { q: "Which is a smart way to use AI to study?", o: ["Have it take your test", "Ask it to quiz you on your notes", "Copy its homework answers", "Let it pick your grades"], a: 1 }
      ]
    },
    {
      id: "ethics", name: "Ethical AI", icon: "scale", color: "#e879a6",
      intro: "Using AI honestly, safely, and fairly, and knowing its limits.",
      topics: [
        { t: "Academic honesty", d: "Turning in AI-written work as your own is <b>cheating</b>. Follow your teacher's AI rules, do your own thinking and writing, and <b>say how you used AI</b> when it helped.", loc: "school" },
        { t: "Privacy", d: "Don't paste private information into AI tools: passwords, addresses, phone numbers, or other people's personal details. Responsible systems collect only what they need and protect it.", loc: "city" },
        { t: "Bias & fairness", d: "If training data leaves people out, AI can work worse for them. That's <b>bias</b>. Fair AI is trained and tested on data from many kinds of people, and checked for unequal results.", loc: "hospital" },
        { t: "Hallucinations", d: "AI can state false facts, or invent quotes and sources, with total confidence. This is called a <b>hallucination</b>. Always double-check important information.", loc: "school" },
        { t: "Misinformation & deepfakes", d: "AI can create fake photos, voices, and videos of real people. Before you believe or share something shocking, <b>check the source</b> and look for trusted news coverage. Never create fakes of real people.", loc: "security" },
        { t: "Access & ownership", d: "Expensive AI tools can leave some people behind, like small farms or schools without funding. People should also know <b>who owns their data</b> and how it's used.", loc: "farm" }
      ],
      checklist: ["Is AI allowed for this task?", "Am I still doing the learning myself?", "Did I fact-check what it told me?", "Did I keep private information out?", "Did I say how I used AI?"],
      check: [
        { q: "AI bias usually happens when…", o: ["The computer is too old", "The training data doesn't fairly represent everyone", "The AI is used at night", "Too many people use it"], a: 1 },
        { q: "What should you avoid typing into a chatbot?", o: ["A math question", "A request for a study plan", "A topic for brainstorming", "Your password or a friend's home address"], a: 3 },
        { q: "Your teacher says no AI on this essay. What's the right choice?", o: ["Don't use AI for it, and follow the rule", "Use AI but don't tell anyone", "Have a friend use AI for you", "Use AI only for the conclusion"], a: 0 }
      ]
    }
  ];

  const LOCS = () => (window.LOCATIONS || []);
  let current = "fundamentals";

  function render(args) {
    if (args && args[0] && SECTIONS.some(s => s.id === args[0])) current = args[0];
    const root = document.getElementById("learn-root");
    const sec = SECTIONS.find(s => s.id === current);
    const done = id => AIverse.state.learned.includes(`lc-${id}`);

    root.innerHTML = `
      <div class="lc-tabs" role="tablist">
        ${SECTIONS.map(s => `
          <a class="lc-tab ${s.id === current ? "active" : ""}" href="#/learn/${s.id}" role="tab" aria-selected="${s.id === current}" style="--c:${s.color}">
            <span class="lc-tab-icon">${icon(s.icon, 20)}</span>
            <span class="lc-tab-text"><b>${s.name}</b><small>${s.topics.length} topics${done(s.id) ? " · Passed" : ""}</small></span>
          </a>`).join("")}
      </div>

      <section class="lc-section" style="--c:${sec.color}">
        <div class="lc-intro"><h2>${sec.name}</h2><p>${sec.intro}</p></div>

        <div class="lc-grid">
          ${sec.topics.map((tp, i) => {
            const loc = LOCS().find(l => l.id === tp.loc);
            return `
            <details class="lc-topic" ${i < 2 ? "open" : ""}>
              <summary>${tp.t}</summary>
              <div class="lc-topic-body">
                <p>${tp.d}</p>
                ${loc ? `<a class="lc-where" href="#/loc/${loc.id}" style="--lc:${loc.color}">${icon(loc.icon, 14)} See it in action: <b>${loc.name}</b></a>` : ""}
              </div>
            </details>`;
          }).join("")}
        </div>

        ${sec.checklist ? `
          <div class="lc-checklist">
            <h3>${icon("circle-check", 18)} Responsible AI checklist</h3>
            <p>Ask yourself before using AI:</p>
            <ol>${sec.checklist.map(c => `<li>${c}</li>`).join("")}</ol>
          </div>` : ""}

        <div class="lc-check">
          <h3>Section check <span>+30 XP</span></h3>
          ${sec.check.map((q, qi) => `
            <fieldset class="lc-q" data-q="${qi}">
              <legend>${qi + 1}. ${q.q}</legend>
              ${q.o.map((o, oi) => `<label class="lc-opt"><input type="radio" name="q${qi}" value="${oi}"><span>${o}</span></label>`).join("")}
            </fieldset>`).join("")}
          <button class="btn" id="lc-submit">Check my answers</button>
          <div class="lc-result" aria-live="polite"></div>
        </div>
      </section>`;

    root.querySelector("#lc-submit").addEventListener("click", () => grade(sec, root));
  }

  function grade(sec, root) {
    let right = 0, answered = 0;
    sec.check.forEach((q, qi) => {
      const fs = root.querySelector(`.lc-q[data-q="${qi}"]`);
      const pick = fs.querySelector("input:checked");
      fs.querySelectorAll(".lc-opt").forEach((lab, oi) => {
        lab.classList.toggle("right", oi === q.a && !!pick);
        lab.classList.toggle("wrong", !!pick && +pick.value === oi && oi !== q.a);
      });
      if (pick) { answered++; if (+pick.value === q.a) right++; }
    });
    const res = root.querySelector(".lc-result");
    if (answered < sec.check.length) {
      res.innerHTML = `Answer all ${sec.check.length} questions first.`;
      res.className = "lc-result show warn";
      return;
    }
    if (right === sec.check.length) {
      const first = AIverse.awardOnce(`lc-${sec.id}`, 30, `${sec.name} checked`);
      res.innerHTML = `<b>Perfect! ${right}/${right}.</b> ${first ? "Section complete." : "You already earned this section's XP."}`;
      res.className = "lc-result show good";
      if (SECTIONS.every(s => AIverse.state.learned.includes(`lc-${s.id}`))) AIverse.awardBadge("ai-scholar", "AI Scholar");
      const tab = document.querySelector(`.lc-tab[href="#/learn/${sec.id}"] small`);
      if (tab && !tab.textContent.includes("Passed")) tab.textContent += " · Passed";
    } else {
      res.innerHTML = `<b>${right}/${sec.check.length} correct.</b> Review the topics above and try again. You need all ${sec.check.length} to complete the section.`;
      res.className = "lc-result show bad";
    }
  }

  AIverse.register("learn", render);
  return { SECTIONS };
})();
