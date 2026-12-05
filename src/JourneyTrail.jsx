import React, { useEffect, useState } from "react";

export const trailNames = ["Leisure", "Growth", "Trajectory"];
export const journeyStorageKey = "mountain-mail-journey-trails-preview-v1";
export const journeyDestinations = {
  Leisure: ["Travel & Vacations", "Hobbies & Interests", "Arts & Culture", "Food & Culinary Exploration", "Friendship & Social Life", "Outdoor Adventures"],
  Growth: ["Higher Education", "Learning a Language", "Reading & Knowledge", "Financial Literacy", "Creative Development", "Communication Skills", "Personal Habits"],
  Trajectory: ["Career Exploration", "Career Transition", "Career Advancement", "Entrepreneurship", "Financial Independence", "Homeownership", "Long-Term Life Planning"]
};

const freshTrail = () => ({ priorities: "", goals: [], pace: "", achievements: [] });
export const loadJourneyTrails = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(journeyStorageKey) || "null");
    return Object.fromEntries(trailNames.map(name => [name, { ...freshTrail(), ...(saved?.[name] || {}) }]));
  } catch {
    return Object.fromEntries(trailNames.map(name => [name, freshTrail()]));
  }
};

const styles = {
  shell: { display: "grid", gap: 18, maxWidth: 920, margin: "0 auto" },
  title: { margin: "2px 0 0", color: "#26324b", fontSize: 24, fontWeight: 550, letterSpacing: "-.02em" },
  step: { display: "grid", gap: 10, padding: "16px 18px", border: "1px solid #e3e7ef", borderRadius: 14, background: "#fff" },
  label: { color: "#536078", fontSize: 13, fontWeight: 550, letterSpacing: ".01em" },
  choices: { display: "flex", flexWrap: "wrap", gap: 8 },
  choice: { border: "1px solid #e0e5ee", borderRadius: 999, background: "#fff", color: "#4f5b72", padding: "8px 12px", fontSize: 13, fontWeight: 450, cursor: "pointer" },
  selected: { borderColor: "#aeb9e4", background: "#f1f3fb", color: "#35436d" },
  field: { width: "100%", border: "1px solid #dfe4ed", borderRadius: 10, padding: "10px 12px", background: "#fcfcfe", color: "#39445a", fontSize: 14, fontWeight: 400, outline: "none" },
  goalRow: { display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid #edf0f5", color: "#4a566d", fontSize: 14 },
  save: { justifySelf: "start", border: "1px solid #cfd6e8", borderRadius: 9, background: "#f4f6fb", color: "#39496f", padding: "8px 12px", fontSize: 13, fontWeight: 500, cursor: "pointer" }
};

export default function JourneyTrail() {
  const [trails, setTrails] = useState(loadJourneyTrails);
  const [path, setPath] = useState("Leisure");
  const [category, setCategory] = useState("");
  const [focus, setFocus] = useState("");
  const [option, setOption] = useState("");
  const [goalDraft, setGoalDraft] = useState("");
  const active = trails[path] || freshTrail();

  useEffect(() => {
    try { window.localStorage.setItem(journeyStorageKey, JSON.stringify(trails)); }
    catch {}
  }, [trails]);

  const updateActive = patch => setTrails(previous => ({
    ...previous,
    [path]: { ...(previous[path] || freshTrail()), ...patch }
  }));

  const addGoal = event => {
    event.preventDefault();
    const label = goalDraft.trim();
    if (!category || !focus.trim() || !option.trim() || !label) return;
    const goal = {
      id: "goal-" + Date.now() + "-" + Math.random(),
      label,
      category,
      focus: focus.trim(),
      option: option.trim(),
      done: false
    };
    updateActive({ goals: [...active.goals, goal] });
    setGoalDraft("");
    setFocus("");
    setOption("");
  };

  const removeGoal = id => updateActive({ goals: active.goals.filter(goal => goal.id !== id) });
  const pickPath = name => {
    setPath(name);
    setCategory("");
    setFocus("");
    setOption("");
    setGoalDraft("");
  };

  return <div className="content-view trail-app" style={styles.shell}>
    <h1 style={styles.title}>Journey</h1>

    <section style={styles.step}>
      <span style={styles.label}>Path</span>
      <div style={styles.choices}>
        {trailNames.map(name => <button key={name} type="button" aria-pressed={path === name} onClick={() => pickPath(name)} style={{ ...styles.choice, ...(path === name ? styles.selected : {}) }}>{name}</button>)}
      </div>
    </section>

    <section style={styles.step}>
      <span style={styles.label}>Category</span>
      <div style={styles.choices}>
        {journeyDestinations[path].map(name => <button key={name} type="button" aria-pressed={category === name} onClick={() => { setCategory(name); setFocus(""); setOption(""); }} style={{ ...styles.choice, ...(category === name ? styles.selected : {}) }}>{name}</button>)}
      </div>
    </section>

    {category && <section style={styles.step}>
      <label style={styles.label} htmlFor="journey-focus">Focus</label>
      <input id="journey-focus" style={styles.field} value={focus} onChange={event => { setFocus(event.target.value); setOption(""); }} />
    </section>}

    {focus.trim() && <section style={styles.step}>
      <label style={styles.label} htmlFor="journey-option">Option</label>
      <input id="journey-option" style={styles.field} value={option} onChange={event => setOption(event.target.value)} />
    </section>}

    {option.trim() && <section style={styles.step}>
      <form onSubmit={addGoal} style={{ display: "grid", gap: 10 }}>
        <label style={styles.label} htmlFor="journey-goal">Goal</label>
        <input id="journey-goal" style={styles.field} value={goalDraft} onChange={event => setGoalDraft(event.target.value)} />
        <button type="submit" style={styles.save} disabled={!goalDraft.trim()}>Add</button>
      </form>
      {active.goals.length > 0 && <div>
        {active.goals.map(goal => <div key={goal.id} style={styles.goalRow}>
          <span style={{ flex: 1 }}>{goal.label}</span>
          <button type="button" aria-label={"Remove " + goal.label} onClick={() => removeGoal(goal.id)} style={{ border: 0, background: "transparent", color: "#818ba0", cursor: "pointer" }}>×</button>
        </div>)}
      </div>}
    </section>}
  </div>;
}
