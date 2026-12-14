/* ===== City lesson: AI and smart traffic ===== */
LESSONS.city = {
  intro: {
    title: "Rush hour at Main & 5th",
    text: [
      "It's 5:30 PM. Hundreds of cars are lined up on Main Street, but the traffic light keeps giving long green lights to 5th Avenue, where almost no one is waiting.",
      "Most traffic lights run on a <b>fixed timer</b>. They switch every set number of seconds whether the road is busy or empty. That wastes time and gas, and adds pollution.",
      "A <b>smart traffic system</b> uses AI to watch the roads, see where cars are waiting, and change the lights to match what is actually happening."
    ],
    fact: "In Pittsburgh, a smart signal system called Surtrac was tested on busy city streets and cut travel times by about 25% and waiting at lights by about 40%."
  },

  learn: [
    {
      icon: "radio-tower",
      tag: "AI Fundamentals",
      title: "Step 1: Collect data",
      text: [
        "AI needs <b>data</b> to make decisions. Smart intersections collect it with cameras, sensors in the road, and anonymous GPS data from phones and cars.",
        "Every second, the system knows how many cars are waiting in each direction and how fast traffic is moving."
      ],
      example: "A camera counts 14 cars waiting northbound and 2 cars waiting eastbound."
    },
    {
      icon: "brain",
      tag: "Machine Learning",
      title: "Step 2: Learn patterns",
      text: [
        "<b>Machine learning</b> means a computer learns patterns from examples instead of being told every rule.",
        "By studying months of traffic data, the system learns that Main Street fills up at 5 PM on weekdays, that rain slows everyone down, and that a stadium game means a rush at 9 PM."
      ],
      example: "The model predicts: \"In 10 minutes, Main Street will be 3× busier than now.\""
    },
    {
      icon: "traffic-cone",
      tag: "AI in Action",
      title: "Step 3: Make decisions",
      text: [
        "Using live data and what it has learned, the AI decides how long each light should stay green. It can also talk to the next intersections so cars hit a \"green wave.\"",
        "This is the basic loop behind most AI systems: <b>input → model → output</b>. Here the input is traffic data, the model is the trained AI, and the output is the light timing."
      ],
      example: "Input: 14 cars north vs 2 east → Model → Output: keep north green 12 more seconds."
    },
    {
      icon: "lock",
      tag: "Ethical AI",
      title: "Watching roads responsibly",
      text: [
        "Cameras on every corner raise <b>privacy</b> questions. Who sees the video? Is it stored? Could it track where people go?",
        "Responsible systems only count vehicles. They don't record faces or license plates, they delete raw video quickly, and they tell the public how the data is used."
      ],
      example: "Good practice: the camera turns video into a number (\"14 cars\") and throws the video away."
    }
  ],

  interact: {
    title: "Control the intersection",
    instructions: "Run the intersection twice: once with a <b>fixed timer</b>, then with the <b>AI</b> in charge. Both runs get the exact same cars at the same times. Which one keeps traffic moving?",
    mount: (el, onDone) => TrafficSim.mount(el, onDone)
  },

  quiz: [
    {
      q: "What information does a smart traffic light use to make decisions?",
      options: ["Random guesses", "Live data about how many cars are waiting", "The names of the drivers", "Only the time on a clock"],
      answer: 1,
      explain: "Smart lights use live sensor and camera data, such as how many cars are waiting in each direction."
    },
    {
      q: "Why do fixed-timer traffic lights often waste time?",
      options: ["They are too bright", "They can't turn red", "They give green lights even when no cars are there", "They use too much electricity"],
      answer: 2,
      explain: "A fixed timer switches on a schedule, so it can give green to an empty road while a long line waits."
    },
    {
      q: "In a smart traffic system, what does \"machine learning\" mean?",
      options: ["The computer learns traffic patterns from past data", "Robots direct traffic", "A person types in every rule", "The lights learn to talk"],
      answer: 0,
      explain: "Machine learning finds patterns in data, like rush hours, so the system can predict and plan."
    },
    {
      q: "Which is the most responsible way to use traffic cameras?",
      options: ["Save all video forever", "Record every license plate", "Share video with anyone who asks", "Count cars without storing faces or plates"],
      answer: 3,
      explain: "Counting vehicles without storing personal details protects people's privacy while still helping traffic."
    }
  ],

  badge: { id: "traffic-tamer", name: "Traffic Tamer", icon: "traffic-cone" },
  summary: "AI turns data (cars waiting) into decisions (light timing). It works best when it's built to respect people's privacy."
};
