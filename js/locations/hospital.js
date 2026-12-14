/* ===== Hospital lesson: AI that helps doctors ===== */
LESSONS.hospital = {
  intro: {
    title: "Night shift in the ER",
    text: [
      "It's 2 AM. The emergency room has 60 chest X-rays waiting to be checked, and there's only one radiologist (a doctor who reads scans) on duty.",
      "Some of those scans could show something serious, like pneumonia. Patients with urgent problems shouldn't have to wait behind everyone else.",
      "This is where <b>medical AI</b> helps. It scans every image in seconds, gives each one a score, and moves the ones that look most worrying to the <b>top of the doctor's list</b>."
    ],
    fact: "An AI system called AlphaFold predicted the 3D shapes of more than 200 million proteins, which helps scientists study diseases and design medicines. Its creators shared the 2024 Nobel Prize in Chemistry."
  },

  learn: [
    {
      icon: "tags",
      tag: "AI Fundamentals",
      title: "Learning from labeled examples",
      text: [
        "Medical AI learns by studying <b>thousands of scans that doctors have already labeled</b>, such as \"healthy\" or \"pneumonia.\"",
        "This is called <b>supervised learning</b>: the AI sees the example and the right answer, makes a guess, checks itself, and adjusts. After enough examples it can label new scans it has never seen."
      ],
      example: "50,000 labeled chest X-rays → the AI learns what pneumonia usually looks like."
    },
    {
      icon: "network",
      tag: "Neural Networks",
      title: "How a neural network \"sees\"",
      text: [
        "Image AI usually uses a <b>neural network</b>: layers of simple math units loosely inspired by brain cells.",
        "Early layers notice simple things like edges and bright spots. Later layers combine those into shapes, and the final layer decides how likely the scan shows a problem."
      ],
      example: "Edges → lung outline → cloudy patch → \"87% likely pneumonia.\""
    },
    {
      icon: "chart-column",
      tag: "AI Tools & Techniques",
      title: "A score, not a diagnosis",
      text: [
        "The AI doesn't say \"sick\" or \"healthy\" for sure. It gives a <b>confidence score</b>, like 87%.",
        "People decide where to set the cutoff. Set it low and you catch more problems but get more <b>false alarms</b>. Set it high and you get fewer alarms but might <b>miss</b> someone. A doctor always makes the final decision."
      ],
      example: "Cutoff 60%: every scan scoring 60% or higher gets flagged for a doctor right away."
    },
    {
      icon: "scale",
      tag: "Ethical AI",
      title: "Bias and privacy in health AI",
      text: [
        "An AI is only as good as its training data. If it learned mostly from one group of patients, it can be <b>less accurate for others</b>. That's called <b>bias</b>, and it can lead to unfair care.",
        "Medical scans are also private. In the U.S., a law called HIPAA protects health information, so training data must be handled securely and with patients' privacy in mind."
      ],
      example: "Fix for bias: train and test the AI on patients of many ages, backgrounds, and hospitals."
    }
  ],

  interact: {
    title: "Set the AI's alert level",
    instructions: "The AI has scored 20 chest scans. Drag the slider to choose how sure the AI must be before a scan gets flagged for a doctor. Each mark shows whether the scan was caught, missed, or a false alarm.",
    mount: (el, onDone) => ScanSim.mount(el, onDone)
  },

  quiz: [
    {
      q: "How does a medical AI learn to spot disease in scans?",
      options: ["It guesses randomly until it's lucky", "By studying thousands of scans that doctors already labeled", "By reading patients' text messages", "It is born knowing medicine"],
      answer: 1,
      explain: "Supervised learning uses labeled examples so the AI can learn what different conditions look like."
    },
    {
      q: "An AI gives a scan a score of 85%. What does that mean?",
      options: ["The patient is 85% healthy", "The scan is 85% finished", "The AI is fairly confident the scan shows a problem, but a doctor should check", "The diagnosis is final"],
      answer: 2,
      explain: "A score is the AI's confidence, not a diagnosis. Doctors make the final decision."
    },
    {
      q: "What usually happens if you LOWER the alert threshold?",
      options: ["You catch more real cases, but get more false alarms", "You catch fewer real cases", "Nothing changes", "The AI becomes smarter"],
      answer: 0,
      explain: "A lower cutoff flags more scans: it catches more real problems but also flags more healthy people."
    },
    {
      q: "An AI was trained mostly on scans from one age group. What's the risk?",
      options: ["It will run slower", "It may be less accurate for other groups (bias)", "It will refuse to work", "There is no risk"],
      answer: 1,
      explain: "Training data that isn't diverse can make AI less accurate, and less fair, for people it didn't learn from."
    }
  ],

  badge: { id: "scan-spotter", name: "Scan Spotter", icon: "stethoscope" },
  summary: "Medical AI is a fast second set of eyes. It gives scores, people choose the cutoffs, and doctors make the final call."
};
