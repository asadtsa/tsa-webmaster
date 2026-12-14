/* ===== School lesson: AI tutors and prompt engineering ===== */
LESSONS.school = {
  intro: {
    title: "Homework at 10 PM",
    text: [
      "Maya has a biology test tomorrow and doesn't understand photosynthesis. Her teacher is offline, but she has an AI chatbot open in another tab.",
      "She could ask the AI to <b>write her answers</b>, or she could use it as a <b>tutor</b> that explains things at her level and quizzes her.",
      "One choice helps her pass the test. The other could get her in trouble and leave her still confused. The difference comes down to <b>how she uses the AI</b> and <b>what she asks it</b>."
    ],
    fact: "Khan Academy built an AI tutor called Khanmigo that is designed to guide students with hints and questions instead of just handing them the answers."
  },

  learn: [
    {
      icon: "message-square",
      tag: "Generative AI",
      title: "How chatbots write answers",
      text: [
        "Chatbots like ChatGPT, Gemini, and Claude are <b>generative AI</b>. They create new text instead of just sorting or labeling things.",
        "They're built on <b>large language models</b> trained on huge amounts of text. When you ask a question, the model predicts the most likely next words, one piece at a time, to build an answer."
      ],
      example: "\"The capital of France is…\" → the model predicts \"Paris\" because that pattern appears constantly in its training text."
    },
    {
      icon: "target",
      tag: "Personalized Learning",
      title: "Learning that adapts to you",
      text: [
        "AI study tools can <b>adapt</b>: if you get questions right they get harder, and if you struggle they slow down and explain more.",
        "Teachers use AI to create practice problems, give quick feedback on drafts, and spot which topics the class finds hardest."
      ],
      example: "A math app notices you keep missing fraction problems and gives you an extra mini-lesson on them."
    },
    {
      icon: "wrench",
      tag: "AI Tools & Techniques",
      title: "Prompt engineering",
      text: [
        "A <b>prompt</b> is what you type to the AI. <b>Prompt engineering</b> means writing prompts that get useful results.",
        "Strong prompts usually include a <b>Role</b> (who the AI should act as), a <b>Task</b> (what to do), <b>Context</b> (what you know and need), and a <b>Format</b> (how the answer should look)."
      ],
      example: "Weak: \"photosynthesis\" → Strong: \"Act as a tutor. Explain the light reactions to a 9th grader in 3 bullet points.\""
    },
    {
      icon: "graduation-cap",
      tag: "Ethical AI",
      title: "Honesty and checking facts",
      text: [
        "Turning in AI-written work as your own is <b>academic dishonesty</b>. Always follow your teacher's AI rules, and say when and how you used AI.",
        "AI can also <b>hallucinate</b>: it may state wrong facts or even make up sources that sound real. Double-check important information with trusted sources like your textbook or teacher."
      ],
      example: "Okay: \"Quiz me on chapter 5.\" Not okay: \"Write my essay so I can turn it in.\""
    }
  ],

  interact: {
    title: "Build a better prompt",
    instructions: "Maya started with a vague prompt. Add each piece to her prompt and watch how the AI tutor's answer changes. Add all four to make an excellent prompt.",
    mount: (el, onDone) => PromptSim.mount(el, onDone)
  },

  quiz: [
    {
      q: "How does an AI chatbot create its answers?",
      options: ["It looks up one perfect answer in a database", "A person types every reply live", "It predicts likely next words based on patterns from its training text", "It copies the first website it finds"],
      answer: 2,
      explain: "Large language models build answers by predicting likely next words, using patterns learned from huge amounts of text."
    },
    {
      q: "Which prompt will probably get the most useful answer?",
      options: ["\"science\"", "\"Act as a tutor. Explain the water cycle to a 7th grader in 4 steps with an example.\"", "\"tell me stuff\"", "\"water cycle??\""],
      answer: 1,
      explain: "It has a role, a clear task, context (7th grade), and a format (4 steps with an example)."
    },
    {
      q: "An AI gives you a quote with a source, but you can't find that source anywhere. What's likely happening?",
      options: ["The AI may have hallucinated a fake source, so verify it", "The source is secret", "The internet is broken", "AI is never wrong, so use it anyway"],
      answer: 0,
      explain: "AI can confidently make up facts and sources. Always check important information yourself."
    },
    {
      q: "Your teacher allows AI for brainstorming. What's the most honest way to use it on an essay?",
      options: ["Have the AI write the essay and turn it in", "Copy the AI's paragraphs but change a few words", "Ask the AI to rewrite a classmate's essay", "Brainstorm ideas with AI, write the essay yourself, and tell your teacher how you used AI"],
      answer: 3,
      explain: "Use AI the way your teacher allows, do your own thinking and writing, and be open about how you used it."
    }
  ],

  badge: { id: "prompt-pro", name: "Prompt Pro", icon: "file-text" },
  summary: "Clear prompts get better answers. Use AI as a tutor, follow your school's rules, and fact-check what it tells you."
};
