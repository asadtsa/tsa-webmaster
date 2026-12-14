/* ===== Security Center lesson: AI vs. spam, scams, and fakes ===== */
LESSONS.security = {
  intro: {
    title: "A message that looks real",
    text: [
      "Jordan's phone buzzes: <i>\"Your bank account is LOCKED. Verify your password within 24 hours.\"</i> It has the bank's logo and looks official. Jordan's thumb is already moving toward the link…",
      "Scammers send billions of messages like this every day, and they're getting better at looking real, sometimes with help from AI.",
      "Inside security centers, <b>AI filters</b> scan messages, links, and account activity around the clock and block threats before they reach you. But no filter is perfect, so <b>you</b> need to know the warning signs too."
    ],
    fact: "Gmail says its AI-powered filters block more than 99.9% of spam, phishing attempts, and malware before they reach people's inboxes."
  },

  learn: [
    {
      icon: "tag",
      tag: "AI Fundamentals",
      title: "Classification: sorting with AI",
      text: [
        "A spam filter is a <b>classifier</b>: an AI that sorts things into groups, like <i>safe</i>, <i>spam</i>, or <i>scam</i>.",
        "It's trained on millions of messages that people have already labeled. Every time someone clicks \"Report spam,\" they add a new example that helps the filter learn."
      ],
      example: "Training data: 10 million messages labeled \"spam\" or \"not spam\" → the AI learns which patterns go with which."
    },
    {
      icon: "flag",
      tag: "AI Tools & Techniques",
      title: "The red flags AI looks for",
      text: [
        "Filters check many clues at once: <b>urgent deadlines</b>, requests for <b>passwords, money, or gift cards</b>, <b>lookalike web addresses</b> (brightbank-secure-login.co instead of brightbank.com), and senders that don't match who they claim to be.",
        "Each clue adds to a <b>suspicion score</b>. If the score is high enough, the message goes to spam or gets a warning banner."
      ],
      example: "Urgent + asks for password + strange link = 97% suspicious → blocked."
    },
    {
      icon: "credit-card",
      tag: "Machine Learning",
      title: "Spotting the unusual",
      text: [
        "Banks use <b>anomaly detection</b>: AI learns your normal patterns, like where you shop and how much you spend, and notices when something doesn't fit.",
        "If your card is suddenly used across the country at 3 AM, the AI can block the charge and send you an alert within seconds."
      ],
      example: "\"Did you just spend $900 in another state?\" → You reply NO → the card is frozen."
    },
    {
      icon: "drama",
      tag: "Ethical AI",
      title: "Deepfakes and misinformation",
      text: [
        "AI can now create fake voices, photos, and videos, called <b>deepfakes</b>. Scammers use them to sound like a family member asking for money, and others use them to spread <b>misinformation</b>.",
        "Protect yourself: slow down, check the source, and verify through a different channel. If \"your cousin\" calls asking for money, hang up and call them back on the number you already have. Never share AI-made fakes of real people."
      ],
      example: "A video of a celebrity saying something shocking? Check trusted news sites before you believe it or share it."
    }
  ],

  interact: {
    title: "Sort the inbox",
    instructions: "Read each message and decide: is it <b>Safe</b>, <b>Spam</b>, or a <b>Scam</b>? After each answer, see what the AI filter thought and which red flags it found.",
    mount: (el, onDone) => InboxSim.mount(el, onDone)
  },

  quiz: [
    {
      q: "How does an AI spam filter learn to recognize spam?",
      options: ["By training on millions of messages already labeled spam or not spam", "By asking the sender if it's spam", "It blocks every email with a link", "A person reads every email"],
      answer: 0,
      explain: "Spam filters are classifiers trained on huge sets of labeled examples, and they keep learning when users report spam."
    },
    {
      q: "Which of these is the biggest red flag?",
      options: ["A teacher reminding you about homework", "\"Verify your password within 24 hours or lose your account: click here\"", "A text from a saved contact", "A newsletter you signed up for"],
      answer: 1,
      explain: "Urgent deadlines combined with requests for your password and an unknown link are classic phishing signs."
    },
    {
      q: "Your bank texts: \"Unusual purchase in another state, was this you?\" What kind of AI likely spotted it?",
      options: ["A chatbot", "A weather model", "Anomaly detection, which noticed activity unlike your normal pattern", "Computer vision"],
      answer: 2,
      explain: "Anomaly detection learns what's normal for you and flags activity that doesn't fit."
    },
    {
      q: "You get a call that sounds exactly like your aunt asking you to send money fast. What's the smartest move?",
      options: ["Send it right away, since it's her voice", "Ask her to text the bank info instead", "Post about it online", "Hang up and call her back on the number you already have"],
      answer: 3,
      explain: "AI voice cloning can copy voices. Verifying through a trusted, separate channel protects you."
    }
  ],

  badge: { id: "scam-buster", name: "Scam Buster", icon: "shield-check" },
  summary: "AI filters stop most threats by spotting patterns, but they make mistakes. Knowing the red flags yourself keeps you safe."
};
