"use client";

import { useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";

type Disruption = "missed" | "sleep" | "sore" | "time";

type Session = {
  day: string;
  date: string;
  type: string;
  title: string;
  meta: string;
  load: number;
  state?: "done" | "missed" | "moved" | "changed";
};

const baseline: Session[] = [
  { day: "MON", date: "13", type: "EASY", title: "Aerobic run", meta: "45 min · Z2", load: 34, state: "done" },
  { day: "TUE", date: "14", type: "QUALITY", title: "6 × 800m", meta: "60 min · Z4", load: 72, state: "missed" },
  { day: "WED", date: "15", type: "EASY", title: "Recovery run", meta: "35 min · Z1", load: 24 },
  { day: "THU", date: "16", type: "STRENGTH", title: "Full body", meta: "45 min · Gym", load: 38 },
  { day: "FRI", date: "17", type: "REST", title: "Rest day", meta: "Mobility · 15 min", load: 4 },
  { day: "SAT", date: "18", type: "LONG", title: "Long run", meta: "105 min · Z2", load: 88 },
  { day: "SUN", date: "19", type: "EASY", title: "Shakeout", meta: "30 min · Z1", load: 20 },
];

const disruptionOptions: { id: Disruption; label: string; detail: string }[] = [
  { id: "missed", label: "Missed intervals", detail: "Tuesday · 60 min" },
  { id: "sleep", label: "Poor sleep", detail: "5h 18m last night" },
  { id: "sore", label: "Sore calf", detail: "3 / 5 discomfort" },
  { id: "time", label: "Short on time", detail: "40 min Thursday" },
];

function buildAdapted(disruptions: Set<Disruption>): Session[] {
  const sessions = baseline.map((session) => ({ ...session }));

  if (disruptions.has("missed")) {
    sessions[1] = { ...sessions[1], title: "Missed · no guilt", meta: "Load safely redistributed", load: 0, state: "missed" };
    sessions[3] = { ...sessions[3], type: "MOVED", title: "5 × 800m", meta: "50 min · Z4", load: 60, state: "moved" };
  }
  if (disruptions.has("sleep")) {
    sessions[2] = { ...sessions[2], type: "RECOVERY", title: "Easy + strides", meta: "25 min · Z1", load: 14, state: "changed" };
  }
  if (disruptions.has("sore")) {
    const target = disruptions.has("missed") ? 3 : 1;
    sessions[target] = { ...sessions[target], type: "LOW IMPACT", title: "Bike endurance", meta: "40 min · Z2", load: 28, state: "changed" };
    sessions[6] = { ...sessions[6], title: "Recovery + calf care", meta: "20 min · easy", load: 10, state: "changed" };
  }
  if (disruptions.has("time")) {
    sessions[3] = { ...sessions[3], title: disruptions.has("sore") ? "Bike express" : "Intervals express", meta: "40 min · focused", load: Math.min(sessions[3].load, 44), state: "changed" };
  }

  sessions[5] = { ...sessions[5], meta: disruptions.has("sore") ? "85 min · easy terrain" : "95 min · Z2", load: disruptions.has("sore") ? 64 : 78, state: "changed" };
  return sessions;
}

export default function Home() {
  const [unlocked, setUnlocked] = useState(false);
  const [opening, setOpening] = useState(false);
  const [disruptions, setDisruptions] = useState<Set<Disruption>>(new Set(["missed"]));
  const [adapted, setAdapted] = useState(false);
  const [adapting, setAdapting] = useState(false);
  const [storyStep, setStoryStep] = useState(0);
  const demoRef = useRef<HTMLElement>(null);

  const sessions = useMemo(
    () => (adapted ? buildAdapted(disruptions) : baseline),
    [adapted, disruptions],
  );

  const planLoad = sessions.reduce((total, item) => total + item.load, 0);
  const baseLoad = baseline.reduce((total, item) => total + item.load, 0);
  const loadDelta = Math.round(((baseLoad - planLoad) / baseLoad) * 100);

  function unlockDemo() {
    if (opening) return;
    setOpening(true);
    setUnlocked(true);
    window.setTimeout(() => demoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 780);
    window.setTimeout(() => setOpening(false), 1250);
  }

  function toggleDisruption(id: Disruption) {
    setAdapted(false);
    setStoryStep(0);
    setDisruptions((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next.size ? next : new Set<Disruption>(["missed"]);
    });
  }

  function adaptPlan() {
    setAdapting(true);
    setAdapted(false);
    setStoryStep(1);
    window.setTimeout(() => setStoryStep(2), 430);
    window.setTimeout(() => setStoryStep(3), 980);
    window.setTimeout(() => {
      setAdapted(true);
      setAdapting(false);
      setStoryStep(4);
    }, 1550);
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Plan Rescue home">
          <span className="brand-mark">A</span>
          <span>AiTrainingPlan</span>
        </a>
        <nav aria-label="Main navigation">
          <a href="#demo">Demo</a>
          <a href="#approach">Approach</a>
          <a href="https://aitrainingplan.app" target="_blank" rel="noreferrer">Product ↗</a>
        </nav>
        <a className="button button-dark header-cta" href="#demo">Try plan rescue <span>›</span></a>
      </header>

      <div className="announcement">
        <strong>PLAN RESCUE</strong>
        <span>One disrupted day shouldn&apos;t derail a training block.</span>
        <a href="#demo">See it adapt</a>
      </div>

      <section id="top" className={`hero ${unlocked ? "hero-unlocked" : ""} ${opening ? "hero-opening" : ""}`}>
        <div className="hero-media" aria-hidden="true">
          <video autoPlay muted loop playsInline poster="hero-poster.jpg">
            <source src="hero-loop.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="hero-grid" aria-hidden="true" />
        <div className="reveal-window" style={{ width: unlocked ? "100%" : "0%" }} aria-hidden="true">
          <div className="reveal-copy">
            <span className="eyebrow">LIVE ADAPTATION</span>
            <div className="mini-week">
              {baseline.slice(0, 5).map((item) => (
                <span key={item.day} className={item.state === "missed" ? "mini-missed" : ""}>{item.day.slice(0, 1)}</span>
              ))}
            </div>
            <p>Tuesday missed. Saturday protected.</p>
          </div>
        </div>

        <div className="hero-copy">
          <p className="hero-kicker">A SMALL ADAPTIVE-PLANNING DEMO</p>
          <h1><span>Your plan can move</span><br /><span>without losing momentum.</span></h1>
          <p className="hero-subtitle">Turn real-life disruptions into a safer, smarter training week—in seconds.</p>
        </div>

        <div className="slice-control">
          <div>
            <span className="eyebrow">SLIDE TO RESCUE THE WEEK</span>
            <p>Miss a workout. Keep the goal.</p>
          </div>
          <button
            type="button"
            className="ios-switch"
            role="switch"
            aria-checked={unlocked}
            aria-label="Reveal the adaptive training demo"
            onClick={unlockDemo}
          >
            <span>{unlocked ? "✓" : "→"}</span>
          </button>
        </div>
      </section>

      <section className="signal-strip" aria-label="Product benefits">
        <span>01 · REAL-TIME RESCHEDULING</span>
        <span>02 · LOAD-AWARE CHANGES</span>
        <span>03 · HUMAN-READABLE RATIONALE</span>
      </section>

      <section id="demo" ref={demoRef} className={`demo-section ${unlocked ? "is-ready" : ""}`}>
        <div className="section-heading">
          <div>
            <p className="eyebrow orange">INTERACTIVE DEMO · WEEK 6 OF 14</p>
            <h2>Life happened.<br /><em>Your goal didn&apos;t move.</em></h2>
          </div>
          <p>Choose what changed. Plan Rescue rebalances intensity, recovery, and timing while protecting the sessions that matter.</p>
        </div>

        <div className="demo-shell">
          <aside className="checkin-panel">
            <div className="panel-title">
              <span>QUICK CHECK-IN</span>
              <span className="live-dot">LIVE</span>
            </div>
            <div className="athlete-card">
              <div className="avatar">KO</div>
              <div><strong>Half marathon · 9 weeks</strong><span>Target 1:44 · Intermediate</span></div>
            </div>
            <p className="field-label">WHAT CHANGED?</p>
            <div className="disruption-list">
              {disruptionOptions.map((option) => {
                const active = disruptions.has(option.id);
                return (
                  <button key={option.id} className={active ? "active" : ""} onClick={() => toggleDisruption(option.id)} aria-pressed={active}>
                    <span className="check-box">{active ? "✓" : ""}</span>
                    <span><strong>{option.label}</strong><small>{option.detail}</small></span>
                  </button>
                );
              })}
            </div>
            <button className="adapt-button" onClick={adaptPlan} disabled={adapting}>
              <span>{adapting ? "Rebalancing your week…" : adapted ? "Adapt again" : "Adapt my week"}</span>
              <b>{adapting ? "···" : "→"}</b>
            </button>
            <p className="privacy-note">SIMULATED DATA · NO ACCOUNT NEEDED</p>
          </aside>

          <div className={`calendar-panel ${adapting ? "is-adapting" : ""} ${adapted ? "has-adapted" : ""}`} data-story-stage={storyStep}>
            <div className="calendar-topline">
              <div><span className="eyebrow">JULY 13–19</span><strong>{adapted ? "Adapted training week" : "Original training week"}</strong></div>
              <div className="metric-row">
                <span><small>WEEKLY LOAD</small><b>{planLoad}</b></span>
                <span><small>FORM</small><b className="positive">+8</b></span>
                <span><small>RISK</small><b className={adapted ? "positive" : "warning"}>{adapted ? "LOW" : "RISING"}</b></span>
              </div>
            </div>

            <div className="week-stage">
              <div className="week-grid">
                {sessions.map((session, index) => (
                  <article key={`${session.day}-${session.title}`} className={`session-card state-${session.state ?? "normal"}`} style={{ "--delay": `${index * 55}ms` } as CSSProperties}>
                    <div className="session-date"><span>{session.day}</span><b>{session.date}</b></div>
                    <span className="session-type">{session.type}</span>
                    <div className="session-icon">{session.type === "REST" ? "—" : session.type.includes("IMPACT") ? "↻" : "↗"}</div>
                    <div className="session-copy"><strong>{session.title}</strong><span>{session.meta}</span></div>
                    <div className="load-bar"><i style={{ width: `${Math.max(8, session.load)}%` }} /></div>
                  </article>
                ))}
              </div>
              <div className="story-motion" aria-hidden="true">
                <span className="story-beacon story-missed">×</span>
                <span className="story-trail"><i /></span>
                <span className="story-beacon story-moved">↗</span>
                <span className="story-beacon story-protected">✓</span>
              </div>
            </div>

            <div className={`coach-note ${adapted ? "visible" : ""}`}>
              <div className="coach-icon">AI</div>
              <div>
                <span className="eyebrow">WHY THIS CHANGED</span>
                <p>{disruptions.has("sore")
                  ? "Impact was reduced to protect your calf. The key aerobic stimulus moves to the bike, while Saturday stays easy and useful."
                  : disruptions.has("missed")
                    ? "The quality session moves later, not closer to your long run. Saturday stays intact with 10 fewer minutes to keep weekly load safe."
                    : "Intensity was trimmed, recovery widened, and your highest-value session stayed in place. No fitness panic required."}</p>
              </div>
              <div className="delta"><span>LOAD CHANGE</span><b>−{Math.max(4, loadDelta)}%</b></div>
            </div>

            {!adapted && !adapting && <div className="calendar-hint"><span>←</span> Select disruptions, then adapt your week</div>}
            {adapting && <div className="adapt-progress" aria-hidden="true"><i /><i /><i /><i /></div>}
          </div>
        </div>
      </section>

      <section id="approach" className="approach-section">
        <div className="approach-intro">
          <p className="eyebrow orange">BUILT FOR THE MESSY MIDDLE</p>
          <h2>A plan should understand<br />the week you&apos;re actually having.</h2>
        </div>
        <div className="approach-grid">
          <article><span>01</span><h3>Protect the goal</h3><p>Race priority and key sessions stay visible while the week changes around them.</p></article>
          <article><span>02</span><h3>Respect the body</h3><p>Recovery signals lower load before fatigue becomes an injury-shaped problem.</p></article>
          <article><span>03</span><h3>Explain the call</h3><p>Every move comes with a plain-language reason, not a mysterious algorithmic shuffle.</p></article>
        </div>
      </section>

      <section className="closing-cta">
        <p className="eyebrow">FROM DISRUPTION TO DIRECTION</p>
        <h2>Your training plan.<br /><span>Still on track.</span></h2>
        <a className="button button-dark" href="#demo">Try the demo again <span>↑</span></a>
      </section>

      <footer>
        <a className="brand" href="#top"><span className="brand-mark">A</span><span>AiTrainingPlan</span></a>
        <p>Concept demo · Plan Rescue · 2026</p>
        <a href="https://aitrainingplan.app" target="_blank" rel="noreferrer">Visit AiTrainingPlan ↗</a>
      </footer>
    </main>
  );
}
