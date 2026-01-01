"use client";

import { useMemo, useState } from "react";
import styles from "./page.module.css";

type VideoFormat = "Short" | "Long";

type VideoEntry = {
  id: string;
  title: string;
  views: number;
  ctr: number;
  avgViewDuration: number; // seconds
  retention: number; // percentage
  format: VideoFormat;
  notes: string;
};

type StrategicMove = {
  title: string;
  detail: string;
};

type VideoConcept = {
  title: string;
  hook: string;
  format: string;
  pacing: string;
  emotionalTone: string;
  arc: string;
  scenes: string[];
  narration: string;
  visualPrompts: string[];
};

type StrategyBundle = {
  persona: {
    id: string;
    label: string;
    descriptor: string;
    differentiation: string;
  };
  averages: {
    views: number;
    ctr: number;
    retention: number;
    avgViewDuration: number;
  };
  winningSignals: string[];
  strugglingSignals: string[];
  strategicMoves: StrategicMove[];
  formatRecommendation: string;
  postingCadence: string;
  tonality: string;
  angle: string;
  videoConcepts: VideoConcept[];
  qualityChecklist: string[];
};

const initialVideos: VideoEntry[] = [
  {
    id: "v1",
    title: "Shy Shelter Cat Learns to Trust in 48 Hours",
    views: 87200,
    ctr: 8.6,
    avgViewDuration: 136,
    retention: 68,
    format: "Short",
    notes: "Viewers praised the soft narration and close-up grooming shots.",
  },
  {
    id: "v2",
    title: "Midnight Zoomies Patrol: Our Cat Guards the Hallway",
    views: 42200,
    ctr: 5.2,
    avgViewDuration: 92,
    retention: 51,
    format: "Short",
    notes: "Audience comments mention loving the POV flashlight scene but wanting a payoff.",
  },
];

const personaKeywords: {
  id: string;
  label: string;
  descriptor: string;
  differentiation: string;
  keywords: string[];
}[] = [
  {
    id: "cute",
    label: "Gentle Trust-Building Moments",
    descriptor: "Lean into slow, tactile visuals, whispered guidance, and the satisfaction of cats softening on camera.",
    differentiation: "Emphasise safe rehabilitation arcs and sensory details audiences can feel.",
    keywords: ["snuggle", "cuddle", "soft", "kitten", "purr", "trust", "gentle", "sleep"],
  },
  {
    id: "funny",
    label: "Chaos & Clever Mischief",
    descriptor: "Highlight unpredictable cat antics with precise comedic timing and reactive editing.",
    differentiation: "Package each story around a single escalating gag that lands within 40 seconds.",
    keywords: ["zoomies", "chaos", "prank", "mischief", "funny", "fails", "wild", "destroyed"],
  },
  {
    id: "heroic",
    label: "Rescue Comeback Diaries",
    descriptor: "Document emotional turnarounds with day-by-day proof of progress and human empathy.",
    differentiation: "Show measurable improvements (weight, confidence, skills) as narrative beats.",
    keywords: ["rescue", "shelter", "adopt", "healed", "injured", "save", "before", "after"],
  },
  {
    id: "smart",
    label: "Clever Feline Masterclass",
    descriptor: "Reveal how cats teach humans through puzzles, training drills, and environmental hacks.",
    differentiation: "Treat each clip as a mini case study with an actionable takeaway for viewers.",
    keywords: ["train", "smart", "learn", "puzzle", "routine", "hack", "strategy", "guide"],
  },
  {
    id: "relax",
    label: "Cinematic Calm Companions",
    descriptor: "Craft ASMR-grade visuals with breathing room, ambient audio, and long lens intimacy.",
    differentiation: "Blend macro tactile shots with ambient soundscapes for couch-friendly replays.",
    keywords: ["relax", "slow", "asmr", "calm", "soothing", "ambient", "rain", "nap"],
  },
  {
    id: "story",
    label: "Narrative Feline Short Films",
    descriptor: "Deliver mini screenplays with cat protagonists, intentional pacing, and emotional twists.",
    differentiation: "Structure each upload with a hook, complication, and poetic resolve within 90 seconds.",
    keywords: ["story", "journey", "mystery", "adventure", "quest", "episode", "chronicles"],
  },
];

const numberFormatter = new Intl.NumberFormat("en-US");

function formatCompactNumber(value: number) {
  if (!Number.isFinite(value)) return "-";
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return Math.round(value).toString();
}

function average(nums: number[]) {
  if (nums.length === 0) return 0;
  return nums.reduce((acc, value) => acc + value, 0) / nums.length;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function calculateVideoScore(video: VideoEntry, maxViews: number, maxDuration: number) {
  const viewScore = maxViews === 0 ? 0 : video.views / maxViews;
  const retentionScore = video.retention / 100;
  const ctrScore = clamp(video.ctr / 12, 0, 1);
  const durationScore = maxDuration === 0 ? 0 : video.avgViewDuration / maxDuration;

  return viewScore * 0.4 + retentionScore * 0.3 + ctrScore * 0.2 + durationScore * 0.1;
}

function detectPersona(
  videos: VideoEntry[],
  audienceNotes: string,
  channelNotes: string
) {
  if (videos.length === 0) {
    return personaKeywords[0];
  }

  const maxViews = Math.max(...videos.map((video) => video.views));
  const maxDuration = Math.max(...videos.map((video) => video.avgViewDuration));
  const audienceTokens = `${audienceNotes} ${channelNotes}`.toLowerCase();

  const personaScores = personaKeywords.map((persona) => {
    const keywordRegex = new RegExp(persona.keywords.join("|"), "gi");
    const baseScore = (audienceTokens.match(keywordRegex)?.length ?? 0) * 0.6;

    const videoScore = videos.reduce((score, video) => {
      const combined = `${video.title} ${video.notes}`.toLowerCase();
      const matchCount = combined.match(keywordRegex)?.length ?? 0;
      const weighted = calculateVideoScore(video, maxViews, maxDuration);
      return score + matchCount * (0.75 + weighted);
    }, 0);

    return {
      persona,
      score: baseScore + videoScore,
    };
  });

  const selected = personaScores.reduce((best, current) => {
    if (!best || current.score > best.score) {
      return current;
    }
    return best;
  }, personaScores[0]);

  return selected && selected.score > 0 ? selected.persona : personaKeywords[0];
}

function inferFormatRecommendation(videos: VideoEntry[], averages: StrategyBundle["averages"], personaId: string) {
  if (videos.length === 0) {
    return "Start with 3x Shorts per week to gather a baseline before publishing a longer anchor episode.";
  }

  const shortCount = videos.filter((video) => video.format === "Short").length;
  const longCount = videos.length - shortCount;

  if (shortCount > longCount && averages.retention < 60) {
    return "Double-down on vertically shot 55-65 second Shorts, pairing tactile hooks with a clean payoff by second 45.";
  }

  if (longCount >= shortCount && averages.avgViewDuration >= 180) {
    return "Publish 6-7 minute horizontal features every other week; splice standout beats into Shorts to maintain reach between hero uploads.";
  }

  if (personaId === "relax") {
    return "Blend 90-second ambient Shorts with occasional 3-minute looping cuts to encourage background replays.";
  }

  return "Alternate two Shorts and one 3-4 minute horizontal compilation each week to build familiarity without fatigue.";
}

function inferPostingCadence(averages: StrategyBundle["averages"], audienceNotes: string) {
  if (averages.views >= 70000 && averages.retention >= 65) {
    return "3 Shorts + 1 anchor upload weekly (release anchor on weekends when viewers can commit).";
  }

  if (/inconsistent|irregular|break/i.test(audienceNotes)) {
    return "Publish every 48 hours for the next 3 weeks to reset audience expectations.";
  }

  if (averages.ctr < 5) {
    return "Stagger releases to Monday, Thursday, Saturday to give each video room to breathe while iterating thumbnails.";
  }

  return "Maintain 3 uploads per week, spacing 36 hours apart to watch retention recovery.";
}

function inferTonality(personaId: string) {
  switch (personaId) {
    case "funny":
      return "Lean into playful narration with quick punch-ins, sound design stingers, and L-cut reactions.";
    case "heroic":
      return "Use grounded, empathetic storytelling with on-screen captions tracking progress metrics.";
    case "smart":
      return "Adopt an insightful mentor voice with purposeful pauses for viewer reflection.";
    case "relax":
      return "Keep narration minimal; prioritise ambient purring, soft foley, and warm grading.";
    case "story":
      return "Treat VO as a cinematic narrator guiding viewers through acts with rising tension.";
    default:
      return "Whispered encouragement, gentle humor, and tactility-focused foley keep viewers emotionally invested.";
  }
}

function extractWinningSignals(videos: VideoEntry[], averages: StrategyBundle["averages"], personaLabel: string) {
  if (videos.length === 0) {
    return [
      "No recent uploads logged. Start tracking at least three videos to surface reliable signals.",
    ];
  }

  const maxViews = Math.max(...videos.map((video) => video.views));
  const maxDuration = Math.max(...videos.map((video) => video.avgViewDuration));

  const sorted = [...videos].sort((a, b) => {
    return calculateVideoScore(b, maxViews, maxDuration) - calculateVideoScore(a, maxViews, maxDuration);
  });

  const topVideo = sorted[0];
  const secondVideo = sorted[1];

  const signals: string[] = [];
  signals.push(
    `"${topVideo.title}" is carrying the lane with ${formatCompactNumber(topVideo.views)} views, ${topVideo.retention}% retention, and a ${topVideo.ctr}% CTR — proof that ${personaLabel.toLowerCase()} resonates.`
  );

  if (secondVideo) {
    const deltaRetention = topVideo.retention - secondVideo.retention;
    signals.push(
      `Keeping tension through the middle beats matters: the top performer maintains a ${deltaRetention > 0 ? `${deltaRetention.toFixed(1)} point` : "similar"} retention lead over the runner-up.`
    );
  }

  if (averages.ctr >= 8) {
    signals.push("Thumbnail + title pairing is already pulling attention; iterate gently to avoid diluting the promise.");
  } else if (averages.retention >= 60) {
    signals.push("Audience satisfaction is strong once viewers click — invest time in sharpening front-end packaging.");
  }

  return signals;
}

function extractStrugglingSignals(videos: VideoEntry[], averages: StrategyBundle["averages"]): string[] {
  if (videos.length === 0) {
    return [
      "CTR, retention, and watch time are unknown — prioritise instrumentation before adjusting creative.",
    ];
  }

  const struggling: string[] = [];

  if (averages.retention < 55) {
    struggling.push(
      `Average retention is ${averages.retention.toFixed(1)}%, signalling viewers drift before the emotional payoff.`
    );
  }

  if (averages.ctr < 6) {
    struggling.push(
      `Average CTR is ${averages.ctr.toFixed(1)}%; thumbnails need clearer stakes and cat-specific intrigue.`
    );
  }

  const lowPerformer = videos.reduce((lowest, current) => {
    if (!lowest) return current;
    return current.retention < lowest.retention ? current : lowest;
  }, videos[0]);

  if (lowPerformer) {
    struggling.push(
      `"${lowPerformer.title}" sheds viewers after ${Math.round(
        lowPerformer.avgViewDuration
      )} seconds — rework middle pacing or condense setup.`
    );
  }

  return struggling;
}

function buildStrategicMoves(
  persona: StrategyBundle["persona"],
  averages: StrategyBundle["averages"],
  audienceNotes: string
): StrategicMove[] {
  const moves: StrategicMove[] = [
    {
      title: "Hook Refresh",
      detail:
        "Design three hook variants that put tactile cat behavior on-screen by second 2; keep copy under four words.",
    },
    {
      title: "Middle Beat Compression",
      detail:
        "Condense exposition into overlay captions so the emotional shift lands before the 40-second mark.",
    },
    {
      title: "Packaging Iteration Routine",
      detail:
        "Test thumbnail crops featuring eye contact versus silhouette within 12 hours of upload and keep the higher CTR version live.",
    },
  ];

  if (persona.id === "heroic") {
    moves.push({
      title: "Progress Ledger",
      detail: "Overlay measurable milestones (weight, appetite, grooming) to visualise the rescue arc for binge value.",
    });
  }

  if (persona.id === "funny") {
    moves[1] = {
      title: "Punchline Timing",
      detail: "Lock the primary joke at second 24-28, then tease a reversal so viewers stay for the loopable tag ending.",
    };
  }

  if (averages.retention < 55) {
    moves.push({
      title: "Retention Drill",
      detail:
        "Storyboard beats on a 5-second grid before shooting; remove any clip that doesn't escalate or resolve tension.",
    });
  }

  if (/community|comment/i.test(audienceNotes)) {
    moves.push({
      title: "Comment Callbacks",
      detail: "Feature top viewer comments as on-screen lower-thirds to reward repeat viewers and boost satisfaction signals.",
    });
  }

  return moves;
}

function craftConcepts(
  personaId: string,
  audienceNotes: string,
  channelGoal: string,
  averages: StrategyBundle["averages"],
  winningSignals: string[]
): VideoConcept[] {
  const emotionalCue = (/rescue|shelter|healed|recover/i.test(audienceNotes) || personaId === "heroic")
    ? "empathy-first"
    : personaId === "funny"
    ? "high-energy"
    : personaId === "relax"
    ? "soothing"
    : "uplifting";

  const basePacing = averages.retention >= 60 ? "Maintain brisk pacing with 1.5 second average shot length." : "Favor deliberate pacing with 2.2 second average shot length.";

  const concepts: VideoConcept[] = [];
  const signalCallback = winningSignals[0]
    ? `Mirror the proof from your data: ${winningSignals[0].replace(/[“”]/g, "\"")}`
    : "Reinforce the visible transformation so viewers recognise progress early.";

  const promptsPool: Record<string, string[][]> = {
    cute: [
      [
        "soft window light, close-up of tabby cat placing paw on human hand, ultra shallow depth, 4k cine lens",
        "handheld macro of cat whiskers quivering while being brushed, natural warm tones",
      ],
      [
        "slow motion sunrise in cozy kitchen, tortoiseshell cat stretching on countertop, steam from kettle",
        "wide angle of cat and human seated on floor, pastel blankets, gentle morning light",
      ],
      [
        "evening rain outside window, orange cat kneading blanket, backlit droplets",
        "macro of cat eyes closing slowly, reflection of fairy lights, cinematic bokeh",
      ],
    ],
    funny: [
      [
        "wide lens living room at night, black cat mid-zoomies leap over sofa, motion blur",
        "fisheye hallway cam, cat skidding around corner, dramatic lighting",
      ],
      [
        "macro of paw hitting light switch, comedic contrast lighting, neon accent",
        "action cam strapped to cat harness, first-person sprint through apartment",
      ],
      [
        "kitchen countertop chaos, cat knocking stack of cups, overhead rig",
        "slow motion tail flick with confetti burst, strobe rim light",
      ],
    ],
    heroic: [
      [
        "dim shelter kennel, calico cat peeking from blanket fort, cinematic grain",
        "handheld shot of caretaker offering treat, soft fill light, emotional focus",
      ],
      [
        "day 3 progress board, marker notes, cozy foster room backdrop",
        "close-up of cat confidently stepping onto scale, warm sunlight",
      ],
      [
        "outdoor catio reveal, natural greenery, shallow depth, vibrant colors",
        "slow motion head boop with foster parent, soft lens flare",
      ],
    ],
    smart: [
      [
        "top-down shot of puzzle feeder maze, silver tabby solving, crisp contrast",
        "macro focus on cat eyes tracking laser pointer path drawn on floor plan",
      ],
      [
        "home lab aesthetic, cat seated beside DIY clicker training chart, neutral palette",
        "slow shutter capture of cat ringing bell, tungsten accent light",
      ],
      [
        "overhead white desk, cat paw sorting color-coded cards, minimal design",
        "tracking shot following cat guiding human down hallway, cinematic lighting",
      ],
    ],
    relax: [
      [
        "moonlit bedroom, cat curled on linen sheets, blue hour tones, static camera",
        "macro of chest rising and falling, synchronized with ambient music waveform",
      ],
      [
        "sunbeam across wooden floor, cat grooming paws, dust motes floating, slow push-in",
        "steam from tea mug, cat tail hanging over table edge, soft focus",
      ],
      [
        "gentle fireplace glow, cat napping on knit blanket, warm cinematic shot",
        "close shot of rain droplets on window, cat silhouette watching outside",
      ],
    ],
    story: [
      [
        "noir-style hallway, cat investigating flickering light, dramatic shadows",
        "close-up of cat picking up mysterious key on floor, shallow depth",
      ],
      [
        "storybook cottage interior, cat decoding map with paw, cozy palette",
        "nighttime rooftop, cat silhouetted against city skyline, cinematic fog",
      ],
      [
        "sun-drenched garden maze, cat leading camera through arches, saturated greens",
        "final reveal of hidden box of treats, golden-hour glow, lens flare",
      ],
    ],
  };

  const blueprint = (
    index: number,
    overrides: Partial<VideoConcept>
  ): VideoConcept => {
    const personaPrompts = promptsPool[personaId as keyof typeof promptsPool] ?? promptsPool.cute;
    const promptSet = personaPrompts[index % personaPrompts.length];
    return {
      title: "",
      hook: "",
      format: personaId === "smart" ? "60-70s Short" : "55-65s Short",
      pacing: basePacing,
      emotionalTone: emotionalCue,
      arc: "Hook → escalation → emotional payoff with optional loop tag",
      scenes: [],
      narration: "",
      visualPrompts: promptSet,
      ...overrides,
    };
  };

  concepts.push(
    blueprint(0, {
      title: "Overnight Confidence Class",
      hook: "Start with a paw reaching out to tap the camera before cutting to the previous night’s shy behavior.",
      arc: "Audience meets hesitant cat → micro-training montage → triumphant confident stride",
      scenes: [
        "Hook: Macro shot of paw touching lens with on-screen text '12 hours ago she hid under the bed'.",
        "Escalation: Three fast beats showing tactile desensitisation (brush, treat, gentle glove).",
        "Payoff: Cat settles calmly on lap while ambient purring carries the loop-ready ending.",
      ],
      narration:
        personaId === "relax"
          ? `Keep narration silent; rely on captions noting each micro-shift. ${signalCallback}`
          : `Soft VO outlining the exact cue-response moment the cat decided the human was safe. ${signalCallback}`,
      pacing: "Front-load three clips within first 9 seconds, then slow cadence as the trust resolves.",
      format: personaId === "heroic" ? "75-85s Short" : "60s Short",
    })
  );

  concepts.push(
    blueprint(1, {
      title: "House Patrol With Gentle Consequences",
      hook: "Open with thermal or night-vision POV as the cat checks a dark hallway, overlay ticking SFX.",
      arc: "Cat assumes patrol role → discovers unexpected trigger → delivers calm but comedic resolution",
      scenes: [
        "Hook: POV glide down hallway with on-screen captions teasing 'She takes security rounds seriously'.",
        "Escalation: Two-cut montage of the cat encountering a creaky door and investigating with paw taps.",
        "Payoff: Reveal it's a misplaced toy; loop by framing silhouette retreating into darkness with playful caption.",
      ],
      narration:
        personaId === "funny"
          ? "Snappy commentator voice calling play-by-play like a documentary narrator who takes the cat too seriously."
          : "Whispered commentary highlighting why the cat feels responsible for the space.",
      pacing: "Alternate 1-second cuts with two slightly longer atmosphere beats to stop retention dips mid-video.",
      format: "50-55s Short",
      emotionalTone: personaId === "funny" ? "high-energy" : "assured",
    })
  );

  concepts.push(
    blueprint(2, {
      title: "Morning Reset Ritual",
      hook: "Freeze-frame checklist hits the screen as the cat nudges a light switch at dawn.",
      arc: "Pre-dawn setup → ritualised sequence of cooperative behaviors → cat cues human to wrap up",
      scenes: [
        "Hook: Cat activating light switch or alarm, overlay text 'Step 1 of her human-training protocol'.",
        "Escalation: Trio of shots (pouring water, aligning food bowl, guiding yoga mat) proving intelligent routine.",
        "Payoff: Cat curls beside journal as checkmarks animate, then eyes flick to camera inviting replay.",
      ],
      narration:
        personaId === "smart"
          ? "Guide VO breaking down why each habit keeps the household on schedule."
          : "Minimal VO; rely on captions to name each ritual and encourage viewers to try it.",
      pacing: "Balance 0.8-second micro-cuts with 3-second slow living moments to earn replay value.",
      format: averages.avgViewDuration >= 160 && personaId !== "funny" ? "3-4 minute Featurette" : "65s Short",
    })
  );

  return concepts;
}

function craftQualityChecklist(persona: StrategyBundle["persona"], concepts: VideoConcept[], averages: StrategyBundle["averages"]) {
  const checklist = [
    "Each new video uses a distinct set piece (shelter room, hallway stakeout, morning ritual) to avoid repetition.",
    "Hooks visualise the cat’s transformation or intent within the first two seconds without relying on narrator exposition.",
    "Maintain safe, cat-friendly actions; no staged stress behaviors or forced tricks.",
  ];

  if (persona.id === "funny") {
    checklist.push("Layer natural cat sounds under comedic music so authenticity never feels sacrificed.");
  }

  if (persona.id === "relax") {
    checklist.push("Capture clean room tone and subtle purring to support ambient playlists.");
  }

  if (averages.retention < 55) {
    checklist.push("Audit the first 20 seconds frame-by-frame to remove redundant reaction shots.");
  }

  const hookPhrases = new Set(concepts.map((concept) => concept.hook.slice(0, 20)));
  if (hookPhrases.size !== concepts.length) {
    checklist.push("Rewrite hook lines to eliminate repeated phrasing across videos.");
  }

  return checklist;
}

function buildStrategy(
  videos: VideoEntry[],
  channelNotes: string,
  audienceNotes: string,
  channelGoal: string
): StrategyBundle {
  const activeVideos = videos.filter((video) => video.title.trim().length > 0);

  const averages = {
    views: average(activeVideos.map((video) => video.views)),
    ctr: average(activeVideos.map((video) => video.ctr)),
    retention: average(activeVideos.map((video) => video.retention)),
    avgViewDuration: average(activeVideos.map((video) => video.avgViewDuration)),
  };

  const persona = detectPersona(activeVideos, audienceNotes, channelNotes);
  const winningSignals = extractWinningSignals(activeVideos, averages, persona.label);
  const strugglingSignals = extractStrugglingSignals(activeVideos, averages);
  const strategicMoves = buildStrategicMoves(persona, averages, audienceNotes);
  const formatRecommendation = inferFormatRecommendation(activeVideos, averages, persona.id);
  const postingCadence = inferPostingCadence(averages, audienceNotes);
  const tonality = inferTonality(persona.id);

  const angle = channelGoal
    ? `Frame upcoming uploads as "${channelGoal}" stories told through ${persona.label.toLowerCase()}.`
    : `Position the channel as the definitive home for ${persona.label.toLowerCase()}.`;

  const concepts = craftConcepts(
    persona.id,
    audienceNotes,
    channelGoal,
    averages,
    winningSignals
  );

  const qualityChecklist = craftQualityChecklist({
    id: persona.id,
    label: persona.label,
    descriptor: persona.descriptor,
    differentiation: persona.differentiation,
  }, concepts, averages);

  return {
    persona,
    averages,
    winningSignals,
    strugglingSignals,
    strategicMoves,
    formatRecommendation,
    postingCadence,
    tonality,
    angle,
    videoConcepts: concepts,
    qualityChecklist,
  };
}

export default function Home() {
  const [videos, setVideos] = useState<VideoEntry[]>(initialVideos);
  const [channelNotes, setChannelNotes] = useState(
    "Focusing on trust-building stories with rescues transitioning into forever homes."
  );
  const [audienceNotes, setAudienceNotes] = useState(
    "Core viewers are 25-44 cat guardians; comments highlight how calming the videos feel before bed."
  );
  const [channelGoal, setChannelGoal] = useState("Grow returning viewers who binge gentle rescue arcs");
  const [strategy, setStrategy] = useState<StrategyBundle | null>(null);

  const averages = useMemo(() => {
    const active = videos.filter((video) => video.title.trim().length > 0);
    return {
      views: average(active.map((video) => video.views)),
      ctr: average(active.map((video) => video.ctr)),
      retention: average(active.map((video) => video.retention)),
      avgViewDuration: average(active.map((video) => video.avgViewDuration)),
    };
  }, [videos]);

  const handleVideoChange = <K extends keyof VideoEntry>(id: string, field: K, value: VideoEntry[K]) => {
    setVideos((prev) =>
      prev.map((video) => {
        if (video.id !== id) return video;
        return { ...video, [field]: value };
      })
    );
  };

  const handleAddVideo = () => {
    const nextIndex = videos.length + 1;
    setVideos((prev) => [
      ...prev,
      {
        id: `v${Date.now()}-${nextIndex}`,
        title: "",
        views: 0,
        ctr: 0,
        avgViewDuration: 0,
        retention: 0,
        format: "Short",
        notes: "",
      },
    ]);
  };

  const handleRemoveVideo = (id: string) => {
    setVideos((prev) => prev.filter((video) => video.id !== id));
  };

  const handleGenerate = () => {
    const bundle = buildStrategy(videos, channelNotes, audienceNotes, channelGoal);
    setStrategy(bundle);
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.badge}>Cat Strategy Command Console</div>
      <header className={styles.header}>
        <h1 className={styles.title}>Advanced Feline Channel Architect</h1>
        <p className={styles.subtitle}>
          Input recent performance signals and receive channel positioning, adaptive strategy, and fresh cat-first video concepts engineered for retention, CTR, and viewer satisfaction.
        </p>
      </header>

      <div className={styles.layout}>
        <div className={styles.leftColumn}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Channel Signals</h2>
            </div>
            <p className={styles.cardHint}>
              Log the latest uploads with honest metrics. Numbers are used strictly to map retention, CTR, and watch behavior.
            </p>
            <div className={styles.videosList}>
              {videos.map((video) => (
                <div key={video.id} className={styles.videoCard}>
                  <div className={styles.videoHeader}>
                    <input
                      className={`${styles.input} ${styles.videoTitleInput}`}
                      placeholder="Video title"
                      value={video.title}
                      onChange={(event) => handleVideoChange(video.id, "title", event.target.value)}
                    />
                    {videos.length > 1 && (
                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => handleRemoveVideo(video.id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className={styles.metricGrid}>
                    <div className={styles.inlineInput}>
                      <label>Views</label>
                      <input
                        className={styles.input}
                        type="number"
                        min={0}
                        value={video.views}
                        onChange={(event) => handleVideoChange(video.id, "views", Number(event.target.value))}
                      />
                    </div>
                    <div className={styles.inlineInput}>
                      <label>CTR (%)</label>
                      <input
                        className={styles.input}
                        type="number"
                        min={0}
                        max={100}
                        step={0.1}
                        value={video.ctr}
                        onChange={(event) => handleVideoChange(video.id, "ctr", Number(event.target.value))}
                      />
                    </div>
                    <div className={styles.inlineInput}>
                      <label>Avg view duration (sec)</label>
                      <input
                        className={styles.input}
                        type="number"
                        min={0}
                        value={video.avgViewDuration}
                        onChange={(event) =>
                          handleVideoChange(video.id, "avgViewDuration", Number(event.target.value))
                        }
                      />
                    </div>
                    <div className={styles.inlineInput}>
                      <label>Retention (%)</label>
                      <input
                        className={styles.input}
                        type="number"
                        min={0}
                        max={100}
                        step={0.1}
                        value={video.retention}
                        onChange={(event) => handleVideoChange(video.id, "retention", Number(event.target.value))}
                      />
                    </div>
                    <div className={styles.inlineInput}>
                      <label>Format</label>
                      <select
                        className={styles.select}
                        value={video.format}
                        onChange={(event) =>
                          handleVideoChange(video.id, "format", event.target.value as VideoFormat)
                        }
                      >
                        <option value="Short">Short</option>
                        <option value="Long">Long</option>
                      </select>
                    </div>
                  </div>
                  <textarea
                    className={styles.textarea}
                    placeholder="Audience feedback, watch behavior, pacing notes..."
                    value={video.notes}
                    onChange={(event) => handleVideoChange(video.id, "notes", event.target.value)}
                  />
                </div>
              ))}
            </div>
            <button type="button" className={styles.addButton} onClick={handleAddVideo}>
              Add another video
            </button>
          </div>

          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Audience & Objectives</h2>
            </div>
            <div className={styles.inputGroup}>
              <div>
                <div className={styles.labelRow}>
                  <span>Audience signals</span>
                  <span>
                    Views avg {numberFormatter.format(Math.round(averages.views))} · CTR {averages.ctr.toFixed(1)}% · Retention {averages.retention.toFixed(1)}%
                  </span>
                </div>
                <textarea
                  className={styles.textarea}
                  value={audienceNotes}
                  onChange={(event) => setAudienceNotes(event.target.value)}
                  placeholder="Who is watching? When? What are they saying in comments?"
                />
              </div>
              <div>
                <div className={styles.labelRow}>
                  <span>Channel POV</span>
                </div>
                <textarea
                  className={styles.textarea}
                  value={channelNotes}
                  onChange={(event) => setChannelNotes(event.target.value)}
                  placeholder="Describe evolving positioning, production constraints, or non-negotiables."
                />
              </div>
              <div>
                <div className={styles.labelRow}>
                  <span>North-star outcome</span>
                </div>
                <input
                  className={styles.input}
                  value={channelGoal}
                  onChange={(event) => setChannelGoal(event.target.value)}
                  placeholder="e.g. Convert viewers into email subscribers, boost average view duration"
                />
              </div>
            </div>
            <button type="button" className={styles.generateButton} onClick={handleGenerate}>
              Generate adaptive strategy
            </button>
          </div>
        </div>

        <div className={styles.rightColumn}>
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 className={styles.cardTitle}>Strategy Output</h2>
              {strategy && (
                <div className={styles.pillRow}>
                  <div className={styles.pill}>{strategy.persona.label}</div>
                  <div className={styles.pill}>{strategy.formatRecommendation.split(" ")[0]} focus</div>
                </div>
              )}
            </div>
            <div className={styles.results}>
              {strategy ? (
                <>
                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.sectionTitle}>Channel Realisation</h3>
                      <p className={styles.cardHint}>{strategy.persona.descriptor}</p>
                    </div>
                    <div className={styles.sectionContent}>
                      <div className={styles.strategyGrid}>
                        <div className={styles.strategyCard}>{strategy.persona.differentiation}</div>
                        <div className={styles.strategyCard}>{strategy.angle}</div>
                        <div className={styles.strategyCard}>{strategy.tonality}</div>
                      </div>
                    </div>
                  </section>

                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.sectionTitle}>Performance Signals</h3>
                    </div>
                    <div className={styles.sectionContent}>
                      <div>
                        <strong>What&apos;s working:</strong>
                        <div className={styles.sectionList}>
                          {strategy.winningSignals.map((signal, index) => (
                            <div key={`win-${index}`}>{signal}</div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <strong>Needs adjustment:</strong>
                        <div className={styles.sectionList}>
                          {strategy.strugglingSignals.map((signal, index) => (
                            <div key={`struggle-${index}`}>{signal}</div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </section>

                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.sectionTitle}>Strategic Moves</h3>
                    </div>
                    <div className={styles.sectionContent}>
                      <div className={styles.strategyGrid}>
                        {strategy.strategicMoves.map((move, index) => (
                          <div key={`move-${index}`} className={styles.strategyCard}>
                            <strong>{move.title}</strong>
                            <br />
                            {move.detail}
                          </div>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.sectionTitle}>Next 3 Videos</h3>
                    </div>
                    <div className={styles.videoConcepts}>
                      {strategy.videoConcepts.map((concept, index) => (
                        <div key={`concept-${index}`} className={styles.conceptCard}>
                          <div className={styles.conceptTitle}>{concept.title}</div>
                          <div className={styles.conceptMeta}>
                            <span>{concept.format}</span>
                            <span>{concept.emotionalTone}</span>
                            <span>{concept.pacing}</span>
                          </div>
                          <div className={styles.sectionList}>
                            <div>
                              <strong>Hook:</strong> {concept.hook}
                            </div>
                            <div>
                              <strong>Arc:</strong> {concept.arc}
                            </div>
                            <div className={styles.sceneList}>
                              {concept.scenes.map((scene, sceneIndex) => (
                                <div key={`scene-${sceneIndex}`}>{scene}</div>
                              ))}
                            </div>
                            <div>
                              <strong>Narration / captions:</strong> {concept.narration}
                            </div>
                          </div>
                          <div>
                            <strong>Visual prompts:</strong>
                            <div className={styles.sceneList}>
                              {concept.visualPrompts.map((prompt, promptIndex) => (
                                <div key={`prompt-${promptIndex}`} className={styles.visualPrompt}>
                                  {prompt}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.sectionTitle}>Quality Gate</h3>
                    </div>
                    <div className={styles.sectionContent}>
                      <div className={styles.qualityChecklist}>
                        {strategy.qualityChecklist.map((item, index) => (
                          <span key={`quality-${index}`}>{item}</span>
                        ))}
                      </div>
                    </div>
                  </section>

                  <section className={styles.section}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.sectionTitle}>Publishing Rhythm</h3>
                    </div>
                    <div className={styles.sectionContent}>
                      <div className={styles.sectionList}>
                        <div>
                          <strong>Format focus:</strong> {strategy.formatRecommendation}
                        </div>
                        <div>
                          <strong>Posting cadence:</strong> {strategy.postingCadence}
                        </div>
                      </div>
                    </div>
                  </section>
                </>
              ) : (
                <p className={styles.placeholder}>
                  Generate the strategy to surface tailored cat-first positioning, adaptive pacing notes, and three original video concepts engineered for retention and satisfaction.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
