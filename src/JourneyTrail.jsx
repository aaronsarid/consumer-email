import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Route, Sparkles, Target } from "lucide-react";

export const trailNames = ["Leisure", "Growth", "Trajectory"];
export const journeyStorageKey = "mountain-mail-journey-trails-preview-v1";
export const journeyDestinations = {
  Leisure: ["Travel & Vacations", "Hobbies & Interests", "Arts & Culture", "Food & Culinary Exploration", "Friendship & Social Life", "Outdoor Adventures"],
  Growth: ["Higher Education", "Learning a Language", "Reading & Knowledge", "Financial Literacy", "Creative Development", "Communication Skills", "Personal Habits"],
  Trajectory: ["Career Exploration", "Career Transition", "Career Advancement", "Entrepreneurship", "Financial Independence", "Homeownership", "Long-Term Life Planning"]
};
const goalOptions = {
  Leisure: {
    "Travel & Vacations": ["Compare two destinations", "Set a trip budget", "Draft a simple itinerary"],
    "Hobbies & Interests": ["Try one hobby session", "Schedule practice time", "Find a local group"],
    "Arts & Culture": ["Choose a museum or performance", "Explore an artist or tradition", "Plan a cultural outing"],
    "Food & Culinary Exploration": ["Cook an unfamiliar recipe", "Plan meals for a week", "Learn one food-safety skill"],
    "Friendship & Social Life": ["Reach out to someone", "Plan a shared activity", "Explore a community group"],
    "Outdoor Adventures": ["Choose an outdoor route", "Plan an outdoor day", "Learn one outdoor safety skill"]
  },
  Growth: {
    "Higher Education": ["Compare two programs", "List enrollment steps", "Set a study block"],
    "Learning a Language": ["Practice for 15 minutes", "Learn useful phrases", "Try a conversation session"],
    "Reading & Knowledge": ["Choose a source to study", "Set a reading target", "Write a short reflection"],
    "Financial Literacy": ["Review one money topic", "Create a spending plan", "Learn how interest works"],
    "Creative Development": ["Complete a creative exercise", "Try a new technique", "Share a piece of work"],
    "Communication Skills": ["Practice active listening", "Prepare for a conversation", "Ask for feedback"],
    "Personal Habits": ["Choose a daily routine", "Track one habit for a week", "Remove one routine barrier"]
  },
  Trajectory: {
    "Career Exploration": ["Research one role", "Talk with someone in the field", "List skills for the role"],
    "Career Transition": ["Compare transition routes", "Update one career document", "Plan a next-step conversation"],
    "Career Advancement": ["Identify one growth skill", "Discuss a development goal", "Document a recent result"],
    "Entrepreneurship": ["Define a customer problem", "Research one market question", "Draft a simple offer"],
    "Financial Independence": ["Define a financial goal", "Review an emergency savings plan", "Compare monthly expenses"],
    "Homeownership": ["Learn the preparation steps", "Estimate a monthly budget", "Research local resources"],
    "Long-Term Life Planning": ["Write a future priority", "Identify a decision to revisit", "Discuss a plan with someone trusted"]
  }
};
const relatedBranches = {
  Leisure: {
    "Travel & Vacations": "Outdoor Adventures",
    "Hobbies & Interests": "Arts & Culture",
    "Arts & Culture": "Hobbies & Interests",
    "Food & Culinary Exploration": "Outdoor Adventures",
    "Friendship & Social Life": "Outdoor Adventures",
    "Outdoor Adventures": "Travel & Vacations"
  },
  Growth: {
    "Higher Education": "Reading & Knowledge",
    "Learning a Language": "Communication Skills",
    "Reading & Knowledge": "Higher Education",
    "Financial Literacy": "Personal Habits",
    "Creative Development": "Communication Skills",
    "Communication Skills": "Personal Habits",
    "Personal Habits": "Reading & Knowledge"
  },
  Trajectory: {
    "Career Exploration": "Career Advancement",
    "Career Transition": "Career Exploration",
    "Career Advancement": "Entrepreneurship",
    "Entrepreneurship": "Financial Independence",
    "Financial Independence": "Homeownership",
    "Homeownership": "Long-Term Life Planning",
    "Long-Term Life Planning": "Financial Independence"
  }
};
const skillAreas = [
  ["Thinking and learning", "Problem-solving, critical thinking, creativity, curiosity, reading, writing, numeracy"],
  ["Working with people", "Communication, listening, empathy, teamwork, conflict resolution, leadership"],
  ["Managing yourself", "Adaptability, resilience, self-awareness, motivation, time management, follow-through"],
  ["Interests", "The topics and experiences a person wants to explore"],
  ["Making and creating", "Writing, design, crafts, music, home cooking, repair, gardening"]
];
const needDismissalKey = "mountain-mail-journey-dismissed-needs-preview-v1";
const needLibrary = [
  {
    id: "everyday-skills",
    paths: trailNames,
    title: "Everyday problem-solving skills",
    detail: "Reading, numeracy, and adaptive problem-solving help people understand information and work through unfamiliar tasks.",
    source: "OECD Survey of Adult Skills",
    url: "https://www.oecd.org/en/about/programmes/piaac.html"
  },
  {
    id: "social-connection",
    paths: ["Leisure", "Trajectory"],
    title: "Supportive social connection",
    detail: "Relationships can provide support; moves, job changes, breakups, retirement, and bereavement can reshape a person’s connections.",
    source: "World Health Organization",
    url: "https://www.who.int/news-room/questions-and-answers/item/social-connection"
  },
  {
    id: "financial-wellbeing",
    paths: ["Growth", "Trajectory"],
    title: "Financial well-being",
    detail: "Useful areas include day-to-day financial control, preparing for a financial shock, progress toward goals, and choice.",
    source: "Consumer Financial Protection Bureau",
    url: "https://www.consumerfinance.gov/consumer-tools/educator-tools/financial-well-being-resources/"
  },
  {
    id: "life-transitions",
    paths: trailNames,
    title: "Support through life transitions",
    detail: "Needs can change with life stages and transitions. A person can update their priorities and pace as circumstances change.",
    source: "WHO life-course framework",
    url: "https://www.who.int/publications/i/item/9789240112575"
  }
];
const loadDismissedNeeds = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(needDismissalKey) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
};
const freshTrail = () => ({ priorities: "", focus: "", goals: [], pace: "", achievements: [], pendingBranch: false });
export const loadJourneyTrails = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(journeyStorageKey) || "null");
    return Object.fromEntries(trailNames.map(name => [name, { ...freshTrail(), ...(saved?.[name] || {}) }]));
  } catch {
    return Object.fromEntries(trailNames.map(name => [name, freshTrail()]));
  }
};

export default function JourneyTrail() {
  const [trails, setTrails] = useState(loadJourneyTrails);
  const [path, setPath] = useState("Leisure");
  const [goalDraft, setGoalDraft] = useState("");
  const [achievementDraft, setAchievementDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [dismissedNeeds, setDismissedNeeds] = useState(loadDismissedNeeds);
  const [leavingNeed, setLeavingNeed] = useState(null);
  const needTouchStart = useRef(null);
  const active = trails[path] || freshTrail();
  const currentInterval = (active.achievements?.length || 0) + 1;
  const completedGoals = active.goals.filter(goal => goal.done).length;
  const paceValue = Number(active.pace);
  const selectedFocus = active.focus || "";
  const currentGoalOptions = selectedFocus ? (goalOptions[path]?.[selectedFocus] || []) : [];
  const lastAchievement = active.achievements[active.achievements.length - 1];
  const suggestedBranch = relatedBranches[path]?.[selectedFocus] || journeyDestinations[path].find(destination => destination !== selectedFocus);
  const pathNeedCards = needLibrary.filter(item => item.paths.includes(path) && !dismissedNeeds[item.id]);
  const canComplete = Boolean(selectedFocus) && active.goals.length >= 3 && active.goals.length <= 5 && completedGoals === active.goals.length && Number.isFinite(paceValue) && paceValue > 0;

  useEffect(() => {
    try { window.localStorage.setItem(journeyStorageKey, JSON.stringify(trails)); }
    catch { setNotice("This browser could not save the preview data."); }
  }, [trails]);

  useEffect(() => {
    try { window.localStorage.setItem(needDismissalKey, JSON.stringify(dismissedNeeds)); }
    catch { setNotice("This browser could not save dismissed suggestions."); }
  }, [dismissedNeeds]);

  const updateActive = patch => setTrails(previous => ({
    ...previous,
    [path]: { ...(previous[path] || freshTrail()), ...patch }
  }));

  const addGoal = event => {
    event.preventDefault();
    const label = goalDraft.trim();
    if (!label || !selectedFocus || active.goals.length >= 5) return;
    updateActive({ goals: [...active.goals, { id: `${Date.now()}-${Math.random()}`, label, done: false }], pendingBranch: false });
    setGoalDraft("");
    setNotice("");
  };

  const addSuggestedGoal = label => {
    if (!selectedFocus || active.goals.length >= 5 || active.goals.some(goal => goal.label === label)) return;
    updateActive({ goals: [...active.goals, { id: "goal-" + Date.now() + "-" + Math.random(), label, done: false }], pendingBranch: false });
    setNotice("");
  };

  const toggleGoal = id => updateActive({
    goals: active.goals.map(goal => goal.id === id ? { ...goal, done: !goal.done } : goal)
  });

  const removeGoal = id => updateActive({ goals: active.goals.filter(goal => goal.id !== id) });

  const dismissNeed = (item, status) => {
    if (leavingNeed) return;
    setLeavingNeed(item.id);
    window.setTimeout(() => {
      setDismissedNeeds(previous => ({
        ...previous,
        [item.id]: { status, dismissedAt: new Date().toISOString() }
      }));
      setLeavingNeed(null);
      const statusText = status === "have" ? "I have it" : status === "know" ? "I know about it" : "swiped away";
      setNotice("“" + item.title + "” marked " + statusText + " and hidden from all Journey paths.");
    }, 420);
  };

  const handleNeedTouchStart = event => {
    const touch = event.touches[0];
    needTouchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleNeedTouchEnd = (event, item) => {
    const start = needTouchStart.current;
    const touch = event.changedTouches[0];
    needTouchStart.current = null;
    if (start && Math.abs(touch.clientX - start.x) > 80 && Math.abs(touch.clientX - start.x) > Math.abs(touch.clientY - start.y)) {
      dismissNeed(item, "swiped");
    }
  };

  const completeInterval = () => {
    if (!canComplete) return;
    const achievement = {
      id: `${Date.now()}-${Math.random()}`,
      interval: currentInterval,
      title: achievementDraft.trim() || `Completed ${active.goals.length} goals`,
      goals: active.goals.map(goal => goal.label),
      focus: selectedFocus,
      pace: paceValue,
      completedAt: new Date().toISOString()
    };
    updateActive({ goals: [], achievements: [...active.achievements, achievement], pendingBranch: true });
    setAchievementDraft("");
    setNotice("Achievement recorded on your " + path + " path at " + paceValue + "× your reference pace.");
  };

  const chooseBranch = destination => {
    updateActive({ focus: destination, pendingBranch: false });
    setGoalDraft("");
    setNotice("Next interval opened on " + destination + " at " + active.pace + "× pace. Choose from its goal options for this category.");
  };

  return <div className="content-view trail-app">
    <style>{`
      .trail-app{display:grid;gap:18px}.trail-intro{padding:4px 2px 0}.trail-intro h1{margin:2px 0 8px}.trail-intro p{max-width:820px}
      .trail-banner{display:flex;gap:14px;align-items:flex-start;padding:18px 20px;border-radius:18px;background:linear-gradient(115deg,#e8ecff,#f0eaff);color:#28344f}
      .trail-banner svg{color:#5967c6;flex:none;margin-top:3px}.trail-banner strong{display:block;color:#172457;font-size:17px}.trail-banner p{margin:5px 0 0;color:#65718b;line-height:1.5}
      .trail-paths{display:flex;gap:10px;flex-wrap:wrap}.trail-paths button{border:1px solid #dbe1f0;border-radius:999px;background:#fff;color:#3f4a64;padding:11px 18px;font-weight:650}.trail-paths button.active{background:#5967c6;border-color:#5967c6;color:#fff;box-shadow:0 6px 16px #5967c633}
      .trail-grid{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(280px,.85fr);gap:16px;align-items:start}.trail-main,.trail-side{display:grid;gap:15px;min-width:0}
      .trail-panel{background:#fff;border:1px solid #e0e5f0;border-radius:18px;padding:20px;box-shadow:0 8px 24px #1b2a5710}.trail-panel h2,.trail-panel h3{color:#172457;margin:0 0 10px}.trail-panel h2{font-size:19px}.trail-panel h3{font-size:17px}.trail-subtle{font-size:13px;line-height:1.55;color:#69758d;margin:0 0 14px}
      .trail-label{display:block;font-weight:650;font-size:14px;color:#35415e;margin:0 0 8px}.trail-field,.trail-panel textarea{width:100%;border:1px solid #ccd5e6;border-radius:11px;background:#fbfcff;padding:11px 12px;color:#23304d;outline:none}.trail-field:focus,.trail-panel textarea:focus{border-color:#6878d4;box-shadow:0 0 0 3px #6878d425}.trail-panel textarea{min-height:86px;resize:vertical;line-height:1.5}
      .trail-input-row{display:flex;gap:9px}.trail-input-row .trail-field{flex:1;min-width:0}.trail-button{border:0;border-radius:11px;padding:11px 15px;background:#5269cf;color:#fff;font-weight:700;white-space:nowrap}.trail-button:disabled{opacity:.45;cursor:not-allowed}.trail-button.secondary{background:#eef1fa;color:#35415e}.trail-button.complete{background:#138a7a}
      .trail-goals{display:grid;gap:8px;margin-top:14px}.trail-goal{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid #e1e6f1;border-radius:11px;background:#fbfcff}.trail-goal input{width:18px;height:18px;accent-color:#138a7a}.trail-goal span{flex:1;color:#2b3651}.trail-goal span.done{text-decoration:line-through;color:#79839a}.trail-goal button{border:0;background:transparent;color:#8a93a6;font-size:18px;padding:3px 6px}
      .trail-meter{display:flex;align-items:center;gap:12px;margin-top:13px}.trail-meter-track{height:8px;flex:1;background:#e8edf6;border-radius:99px;overflow:hidden}.trail-meter-track span{display:block;height:100%;background:#138a7a;border-radius:99px;transition:width .2s}.trail-meter small{color:#69758d;white-space:nowrap}
      .trail-pace{display:grid;grid-template-columns:1fr 130px;gap:14px;align-items:center}.trail-pace .trail-field{text-align:center;font-weight:700;font-size:18px}.trail-positive{display:block;font-size:12px;color:#69758d;margin-top:6px}
      .trail-achievement-total{font-size:36px;font-weight:800;color:#5967c6;line-height:1}.trail-achievement-caption{margin:5px 0 14px;color:#69758d;font-size:13px}.trail-consistency{display:flex;gap:9px;align-items:center;padding:12px;border-radius:12px;background:#e8f5f1;color:#126b5f;font-weight:700;font-size:13px}.trail-history{display:grid;gap:9px;margin-top:14px}.trail-history-item{padding:12px;border-radius:12px;background:#f7f8fc;border:1px solid #e5e9f2}.trail-history-item strong{display:block;color:#293550;font-size:14px}.trail-history-item small{display:block;color:#758098;margin-top:5px}
      .trail-skills{padding:19px 20px;border-radius:18px;background:#172457;color:#fff}.trail-skills-head{display:flex;gap:10px;align-items:center;margin-bottom:13px}.trail-skills-head svg{color:#c5cbff}.trail-skills-head h2{font-size:18px;margin:0}.trail-skills-head p{font-size:12px;color:#d4daf6;margin:4px 0 0}.trail-skill-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.trail-skill{padding:10px 11px;border:1px solid #ffffff26;background:#ffffff0a;border-radius:11px}.trail-skill strong{font-size:12px;display:block;color:#fff;margin-bottom:4px}.trail-skill span{font-size:11px;line-height:1.4;color:#d9def2;display:block}
      .trail-note{padding:12px 14px;border-radius:12px;background:#f2f4fa;color:#69758d;font-size:12px;line-height:1.5}.trail-status{padding:11px 13px;border-radius:11px;background:#edf7f3;color:#176e60;font-size:13px;font-weight:600}
      .trail-category-panel{display:grid;gap:12px}.trail-category-options{display:flex;flex-wrap:wrap;gap:8px}.trail-category-options button{border:1px solid #dbe1f0;border-radius:999px;background:#fff;color:#3f4a64;padding:9px 12px;font-weight:650;font-size:12px}.trail-category-options button.selected{background:#5967c6;border-color:#5967c6;color:#fff;box-shadow:0 5px 13px #5967c633}.trail-goal-options{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 14px}.trail-goal-options button{border:1px solid #dbe1f0;border-radius:10px;background:#f8f9fd;color:#3f4a64;padding:8px 10px;font-size:12px;font-weight:600}.trail-goal-options button:disabled{opacity:.45;cursor:not-allowed}.trail-pace-options{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.trail-pace-options button{border:1px solid #dbe1f0;border-radius:9px;background:#fff;color:#3f4a64;padding:8px 12px;font-weight:700}.trail-pace-options button.selected{background:#5967c6;border-color:#5967c6;color:#fff}.trail-branch-stop{padding:14px;border:1px solid #d7def0;border-radius:13px;background:linear-gradient(120deg,#f3f5ff,#f7f2ff);margin-top:13px}.trail-branch-stop strong{display:block;color:#24345c;margin-bottom:5px}.trail-branch-stop p{margin:0 0 10px;color:#5f6c86;font-size:13px;line-height:1.5}.trail-branch-actions{display:flex;gap:8px;flex-wrap:wrap}.trail-branch-actions button{border:1px solid #d4dcf0;border-radius:9px;background:#fff;color:#35415e;padding:8px 11px;font-weight:650;font-size:12px}.trail-needs-grid{display:grid;gap:10px}.trail-need-card{padding:14px;border:1px solid #e0e5f0;border-radius:14px;background:#fbfcff;transition:transform .38s ease,opacity .38s ease,border-color .38s ease}.trail-need-card.leaving{transform:translateX(110px);opacity:.15;border-color:#7785d4}.trail-need-card.leaving .trail-need-copy{text-decoration:line-through;color:#8a93a6}.trail-need-title{display:block;color:#293550;font-size:15px;margin-bottom:5px}.trail-need-copy{margin:0 0 8px;color:#69758d;font-size:13px;line-height:1.5}.trail-need-source{font-size:11px;color:#5967c6;font-weight:650}.trail-need-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:11px}.trail-need-actions button{border:1px solid #dbe1f0;border-radius:9px;background:#fff;color:#3f4a64;padding:8px 10px;font-weight:650;font-size:12px}.trail-need-actions button:hover{border-color:#6878d4;background:#f1f3ff}.trail-need-hint{display:block;color:#7a8499;font-size:11px;margin-top:8px}.trail-needs-empty{padding:12px;border-radius:11px;background:#f3f5fa;color:#69758d;font-size:13px;line-height:1.5}
      @media(max-width:900px){.trail-grid{grid-template-columns:1fr}.trail-skill-list{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:560px){.trail-panel{padding:16px}.trail-pace{grid-template-columns:1fr 100px}.trail-input-row{align-items:stretch}.trail-input-row .trail-button{padding:10px}.trail-skill-list{grid-template-columns:1fr}.trail-paths button{flex:1;padding:10px 12px}}
    `}</style>

    <div className="trail-intro">
      <p className="eyebrow">PRIORITIES → GOALS → JOURNEY</p>
      <h1>Your Journey, one Trail at a time</h1>
      <p className="muted">Start with what matters to you. Set goals, choose your pace, and record achievements separately on each path.</p>
    </div>

    <div className="trail-banner">
      <Route size={22}/>
      <div><strong>Goals come before the Journey. Skills travel with you.</strong><p>Each Trail keeps its own priorities, goals, pace, completion, and achievement tally.</p></div>
    </div>

    <div className="trail-paths" role="tablist" aria-label="Journey paths">
      {trailNames.map(name => <button key={name} type="button" role="tab" aria-selected={path === name} className={path === name ? "active" : ""} onClick={() => { setPath(name); setGoalDraft(""); setAchievementDraft(""); setNotice(""); }}>{name}</button>)}
    </div>

    <section className="trail-panel trail-category-panel">
      <div><h2>{path} categories and options</h2><p className="trail-subtle">Choose a starting point. You can change branches at each completed interval.</p></div>
      <div className="trail-category-options" role="group" aria-label={path + " categories"}>
        {journeyDestinations[path].map(destination => <button key={destination} type="button" className={selectedFocus === destination ? "selected" : ""} aria-pressed={selectedFocus === destination} onClick={() => { updateActive({ focus: destination, pendingBranch: false }); setNotice(""); }}>{destination}</button>)}
      </div>
      <small className="trail-positive">{selectedFocus ? "Selected: " + selectedFocus : "Choose a category to see its goal options."}</small>
    </section>

    <div className="trail-grid">
      <div className="trail-main">
        <section className="trail-panel">
          <h2>I have… priorities</h2>
          <p className="trail-subtle">What matters most on your {path} path right now? Your priorities stay with this Trail.</p>
          <label className="trail-label" htmlFor="trail-priorities">My priorities</label>
          <textarea id="trail-priorities" value={active.priorities} onChange={e => updateActive({ priorities: e.target.value })} placeholder="Write one or more priorities…" maxLength={1200}/>
        </section>

        <section className="trail-panel trail-needs-panel">
          <h2>Needs and supports along {path}</h2>
          <p className="trail-subtle">Research-informed suggestions you can keep, acknowledge, or swipe away. Clearing a shared suggestion hides it from every Journey path in this browser.</p>
          <div className="trail-needs-grid">
            {pathNeedCards.length ? pathNeedCards.map(item => <article key={item.id} className={"trail-need-card " + (leavingNeed === item.id ? "leaving" : "")} onTouchStart={handleNeedTouchStart} onTouchEnd={event => handleNeedTouchEnd(event, item)}>
              <div>
                <strong className="trail-need-title">{item.title}</strong>
                <p className="trail-need-copy">{item.detail}</p>
                <a className="trail-need-source" href={item.url} target="_blank" rel="noreferrer">Research: {item.source}</a>
              </div>
              <div className="trail-need-actions">
                <button type="button" onClick={() => dismissNeed(item, "have")}>I have it</button>
                <button type="button" onClick={() => dismissNeed(item, "know")}>I know about it</button>
              </div>
              <small className="trail-need-hint">Choose either response or swipe this card to hide it from all three paths.</small>
            </article>) : <div className="trail-needs-empty">You’ve cleared the suggestions for this path. They’ll stay hidden across Leisure, Growth, and Trajectory.</div>}
          </div>
        </section>

        <section className="trail-panel">
          <h2>I have… goals</h2>
          <p className="trail-subtle">Add 3–5 goals for this interval. The interval length will be defined later.</p>
          <p className="trail-label">{selectedFocus ? "Options for " + selectedFocus : "Choose a category above to see options"}</p>
          <div className="trail-goal-options">{currentGoalOptions.map(option => <button key={option} type="button" disabled={!selectedFocus || active.goals.length >= 5 || active.goals.some(goal => goal.label === option)} onClick={() => addSuggestedGoal(option)}>+ {option}</button>)}</div>
          <form className="trail-input-row" onSubmit={addGoal}>
            <input className="trail-field" aria-label="New goal" value={goalDraft} onChange={e => setGoalDraft(e.target.value)} placeholder="Add a goal for this path" maxLength={180}/>
            <button className="trail-button" type="submit" disabled={!goalDraft.trim() || !selectedFocus || active.goals.length >= 5}>Add goal</button>
          </form>
          {active.goals.length > 0 && <div className="trail-goals">{active.goals.map(goal => <label className="trail-goal" key={goal.id}>
            <input type="checkbox" checked={goal.done} onChange={() => toggleGoal(goal.id)}/>
            <span className={goal.done ? "done" : ""}>{goal.label}</span>
            <button type="button" aria-label={`Remove ${goal.label}`} onClick={() => removeGoal(goal.id)}>×</button>
          </label>)}</div>}
          <div className="trail-meter"><div className="trail-meter-track"><span style={{width: `${active.goals.length ? completedGoals / active.goals.length * 100 : 0}%`}}/></div><small>{completedGoals}/{active.goals.length} complete · {active.goals.length}/5 goals</small></div>
        </section>

        <section className="trail-panel">
          <h2>My desired pace</h2>
          <p className="trail-subtle">Pace is a positive multiplier against your own reference pace: 1.0 is your reference, 0.75 is gentler, and 1.25 is faster. Each path keeps its own value; interval timing is still to be set.</p>
          <div className="trail-pace"><div><label className="trail-label" htmlFor="trail-pace">Desired pace · p &gt; 0</label><small className="trail-positive">This is your pace setting for {path}; it does not rank you against anyone.</small></div><input className="trail-field" id="trail-pace" type="number" min="0" step="any" value={active.pace} onChange={e => updateActive({ pace: e.target.value })} placeholder="e.g. 1.0"/></div>
          <div className="trail-pace-options" role="group" aria-label={path + " pace options"}>{[0.75,1,1.25].map(value => <button key={value} type="button" className={Number(active.pace) === value ? "selected" : ""} aria-pressed={Number(active.pace) === value} onClick={() => updateActive({ pace: String(value) })}>{value.toFixed(2)}×</button>)}</div>
        </section>

        <section className="trail-panel">
          <h2>I am complete</h2>
          <p className="trail-subtle">When all 3–5 goals in this interval are complete, record the life achievement for this Trail.</p>
          <label className="trail-label" htmlFor="trail-achievement">Achievement to record <span className="trail-subtle">(optional)</span></label>
          <div className="trail-input-row"><input className="trail-field" id="trail-achievement" value={achievementDraft} onChange={e => setAchievementDraft(e.target.value)} placeholder="What did you accomplish?" maxLength={180}/>{active.pendingBranch ? <div className="trail-status">Interval recorded at {lastAchievement?.pace}× pace.</div> : <button type="button" className="trail-button complete" disabled={!canComplete} onClick={completeInterval}>I am complete</button>}</div>
          {!canComplete && !active.pendingBranch && <small className="trail-positive">{!selectedFocus ? "Choose a path category, then add 3–5 goals, complete them, and set a positive pace to finish this interval." : "Add 3–5 goals, complete each one, and set a positive pace to finish this interval."}</small>}
          {active.pendingBranch && lastAchievement && <div className="trail-branch-stop" aria-live="polite">
            <strong>Interval {lastAchievement.interval} stopping point · pace {lastAchievement.pace}×</strong>
            <p>You completed {lastAchievement.goals.length} goals in {lastAchievement.focus || selectedFocus}. Continue on this branch at your pace, or explore {suggestedBranch} next.</p>
            <div className="trail-branch-actions">
              <button type="button" onClick={() => chooseBranch(selectedFocus)}>Continue {selectedFocus}</button>
              {suggestedBranch && <button type="button" onClick={() => chooseBranch(suggestedBranch)}><ArrowRight size={13}/> Explore {suggestedBranch}</button>}
            </div>
          </div>}
          {notice && <p className="trail-status" role="status">{notice}</p>}
        </section>
      </div>

      <aside className="trail-side">
        <section className="trail-panel">
          <h2>{path} achievement tally</h2>
          <div className="trail-achievement-total">{active.achievements.length}</div>
          <p className="trail-achievement-caption">life achievements recorded on this path</p>
          <div className="trail-consistency"><CheckCircle2 size={18}/> Consistency at your chosen pace is the reward.</div>
          {active.achievements.length > 0 && <div className="trail-history">{[...active.achievements].reverse().map(item => <div className="trail-history-item" key={item.id}><strong>{item.title}</strong><small>Interval {item.interval} · pace {item.pace} · {new Date(item.completedAt).toLocaleDateString()}</small></div>)}</div>}
          {active.achievements.length === 0 && <p className="trail-subtle" style={{marginTop:14}}>Your achievements stay separate from the other Journey paths.</p>}
        </section>
        <section className="trail-skills">
          <div className="trail-skills-head"><Sparkles size={20}/><div><h2>Skills across every Trail</h2><p>Skills support progress across all three paths.</p></div></div>
          <div className="trail-skill-list">{skillAreas.map(([name, examples]) => <div className="trail-skill" key={name}><strong>{name}</strong><span>{examples}</span></div>)}</div>
        </section>
        <div className="trail-note"><strong>Still to define:</strong> interval duration and the exact achievement tally formula. This preview saves Trail data in this browser only; it is not synced to a Mountain Mail account.</div>
      </aside>
    </div>
  </div>;
}
