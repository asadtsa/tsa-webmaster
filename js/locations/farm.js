/* ===== Farm lesson: AI for crops and weather ===== */
LESSONS.farm = {
  intro: {
    title: "A dry week on a Texas farm",
    text: [
      "The Garcia family grows cotton on 800 acres. This week's forecast says heat in the high 90s, but storms might roll in mid-week.",
      "If they water too little, the crops dry out. If they water right before a big rain, they waste thousands of gallons and soak the roots. They can't walk every row to check, either.",
      "Today, many farms use <b>AI</b> that reads data from soil sensors, drones, and weather forecasts to decide <b>where and when</b> crops need water, fertilizer, or weed control."
    ],
    fact: "John Deere's See & Spray uses cameras and AI to spot weeds and spray only them. Farmers using it in 2024 saved an average of 59% of their herbicide compared to spraying the whole field."
  },

  learn: [
    {
      icon: "thermometer",
      tag: "AI Fundamentals",
      title: "Sensors everywhere",
      text: [
        "Smart farms are covered in <b>sensors</b>: probes in the soil measure moisture, weather stations track rain and heat, and drones and satellites take pictures of whole fields.",
        "Together these devices are called the <b>Internet of Things (IoT)</b>. They send a constant stream of data that the AI can learn from."
      ],
      example: "A soil probe reports: \"Field 3, moisture 38%, dropping 2% per hour.\""
    },
    {
      icon: "eye",
      tag: "Computer Vision",
      title: "Teaching computers to see crops",
      text: [
        "<b>Computer vision</b> is AI that understands images. After training on thousands of labeled photos, it can tell a crop from a weed or spot leaves with signs of disease.",
        "Cameras on tractors and drones can check every plant, something no person could do on 800 acres."
      ],
      example: "A drone photo shows yellow patches → the AI flags them as possible disease for the farmer to check."
    },
    {
      icon: "trending-up",
      tag: "Machine Learning",
      title: "Predicting what happens next",
      text: [
        "Machine learning models combine sensor data with <b>weather forecasts</b> and years of past harvests to make <b>predictions</b>.",
        "They can estimate how much water the soil will lose tomorrow, when a field will be ready to harvest, or how big the harvest will be."
      ],
      example: "Hot, dry day + 90% rain chance on Wednesday → \"Water Tuesday, skip Wednesday and Thursday.\""
    },
    {
      icon: "handshake",
      tag: "Ethical AI",
      title: "Who benefits, and who owns the data?",
      text: [
        "AI farm equipment can be very expensive. If only big farms can afford it, <b>small family farms could fall behind</b>. That's a fairness issue.",
        "There's also <b>data ownership</b>: the information collected about a farmer's fields is valuable. Farmers should know who can see it, sell it, or use it."
      ],
      example: "Good practice: a clear agreement that the farmer owns their field data and decides who can use it."
    }
  ],

  interact: {
    title: "Plan a week of watering",
    instructions: "Keep the soil moisture in the green <b>healthy zone</b> (35–80%) all week. Tap <b>Water</b> on the days you want to irrigate, run the week, then compare your plan with the AI's.",
    mount: (el, onDone) => IrrigationSim.mount(el, onDone)
  },

  quiz: [
    {
      q: "What does a soil moisture sensor give a farm's AI?",
      options: ["Data about how wet the soil is", "The price of cotton", "A picture of the farmer", "The farm's address"],
      answer: 0,
      explain: "Sensors provide the data. Here it's how much water is in the soil, which the AI uses to make decisions."
    },
    {
      q: "The soil is in the healthy range and there's a 90% chance of heavy rain tomorrow. What will a smart irrigation AI most likely do?",
      options: ["Water extra just in case", "Skip watering and let the rain do the work", "Turn off all the sensors", "Harvest the crops immediately"],
      answer: 1,
      explain: "By combining sensor data with the forecast, the AI avoids wasting water right before a storm."
    },
    {
      q: "How does computer vision help with weeds?",
      options: ["It pulls weeds out by hand", "It makes weeds grow slower", "It spots weeds in camera images so only those spots get sprayed", "It counts the farm's money"],
      answer: 2,
      explain: "Computer vision recognizes weeds in images, so sprayers can target just the weeds instead of the whole field."
    },
    {
      q: "Which is a real fairness concern about AI in farming?",
      options: ["AI makes vegetables taste worse", "Tractors become too fast", "Rain stops falling", "Expensive AI tools could leave small farms behind"],
      answer: 3,
      explain: "If only large farms can afford AI tools, smaller farms may struggle to compete. Access and data ownership both matter."
    }
  ],

  badge: { id: "crop-whisperer", name: "Crop Whisperer", icon: "wheat" },
  summary: "Farm AI combines sensors, cameras, and forecasts to use only the water and chemicals crops really need."
};
