/** Manages visibility and click actions for timer. */

import {
  createActionButton,
  createHintMessage,
  createNumberInput,
} from "@fae-suite/ui/dom";
import "./timer.css";
export const defaults = {
  step: 1, unit: "", variant: "default" as "default" | "inline",
  wheelStep: "hover" as false | "focus" | "hover", disabled: false,
};

export function mount(host: HTMLElement) {
  let inputOptions = defaults;
  host.innerHTML = `<section class="timer-card" aria-label="Interactive countdown"><header><span class="timer-caption">Countdown</span><span class="timer-status" role="status">Ready</span></header>
<div class="timer-body"><div class="timer-face"><svg aria-hidden="true" viewBox="0 0 120 120"><circle class="track" cx="60" cy="60" r="51"/><circle class="progress" cx="60" cy="60" r="51" pathLength="100"/><g class="ticks"></g></svg><div class="clock-hands"></div></div><div class="digits"><output aria-label="Time remaining">01:00</output><span>Time remaining</span></div></div>
<footer><div class="duration"><span>Duration (seconds)</span><div class="number-host"></div></div><div class="timer-actions"></div></footer><div class="timer-error" hidden></div></section>`;
  const get = <T extends HTMLElement>(s: string) => host.querySelector<T>(s)!;
  const ticks = get(".ticks");
  for (let i = 0; i < 60; i++) {
    const tick = document.createElementNS("http://www.w3.org/2000/svg", "line");
    for (const [attr, val] of Object.entries({
      x1: "60",
      x2: "60",
      y1: "18",
      y2: i % 5 ? "20" : "23",
      transform: "rotate(" + i * 6 + " 60 60)",
    }))
      tick.setAttribute(attr, val);
    ticks.append(tick);
  }
  let duration = 60,
    remaining = 60000,
    deadline = 0,
    interval = 0,
    phase = "Ready",
    valid = true;
  const actions = get(".timer-actions");
  const startContent = document.createElement("span");
  startContent.className = "timer-action-label";
  startContent.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 16 16"><path class="play-icon" d="M4 2.5 13 8l-9 5.5z"/><path class="pause-icon" d="M4 3h3v10H4zm5 0h3v10H9z"/></svg><span>Start</span>';
  const startLabel = startContent.querySelector("span")!;
  const startAction = createActionButton(actions, {
    kind: "toolbar",
    className: "start",
    content: startContent,
    onClick: toggleTimer,
  });
  const resetContent = document.createElement("span");
  resetContent.className = "timer-action-label";
  resetContent.innerHTML =
    '<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6a5.25 5.25 0 1 1 0 4m0-7v3h3"/></svg>Reset';
  const resetAction = createActionButton(actions, {
    kind: "toolbar",
    className: "reset",
    content: resetContent,
    onClick: resetTimer,
  });
  const start = get<HTMLButtonElement>(".start");
  const error = get(".timer-error");
  const errorHint = createHintMessage(error, {
    content: "Enter a whole number from 1 to 3,600.",
    tone: "error",
  });
  const read = (text: string) => {
    if (phase === "Running" || phase === "Paused") return;
    valid = /^\d+$/.test(text) && Number(text) >= 1 && Number(text) <= 3600;
    error.hidden = valid;
    start.disabled = !valid;
    if (valid) {
      duration = Number(text);
      remaining = duration * 1000;
      phase = "Ready";
      input.update(settings());
      paint();
    }
  };
  function settings() {
    return {
      value: duration,
      min: 1,
      max: 3600,
      ...inputOptions,
      disabled: inputOptions.disabled || phase === "Paused" || phase === "Running",
      ariaLabel: "Duration in seconds",
      onTextChange: read,
      onChange: (n: number) => read(String(n)),
    };
  }
  const input = createNumberInput(get(".number-host"), settings());
  function paint() {
    const seconds = Math.ceil(remaining / 1000);
    get("output").textContent =
      String(Math.floor(seconds / 60)).padStart(2, "0") +
      ":" +
      String(seconds % 60).padStart(2, "0");
    const fraction = Math.max(0, remaining / (duration * 1000));
    get(".progress").style.strokeDasharray = 100 * fraction + " 100";
    get(".clock-hands").style.transform =
      "rotate(" + (1 - fraction) * 360 + "deg)";
    if (get(".timer-status").textContent !== phase)
      get(".timer-status").textContent = phase;
    start.dataset.running = String(phase === "Running");
    startLabel.textContent =
      phase === "Running" ? "Pause" : phase === "Paused" ? "Resume" : "Start";
  }
  function tick() {
    remaining = Math.max(0, deadline - Date.now());
    if (!remaining) {
      phase = "Finished";
      clearInterval(interval);
      input.update(settings());
    }
    paint();
  }
  function toggleTimer() {
    if (!valid) return;
    if (phase === "Running") {
      tick();
      if (remaining) phase = "Paused";
      clearInterval(interval);
    } else {
      if (phase !== "Paused") remaining = duration * 1000;
      phase = "Running";
      deadline = Date.now() + remaining;
      interval = window.setInterval(tick, 100);
    }
    input.update(settings());
    paint();
  }
  function resetTimer() {
    clearInterval(interval);
    phase = "Ready";
    valid = true;
    remaining = duration * 1000;
    error.hidden = true;
    start.disabled = false;
    input.update(settings());
    paint();
  }
  function dispose() {
    clearInterval(interval);
    input.dispose();
    startAction.dispose();
    resetAction.dispose();
    errorHint.dispose();
  }
  return Object.assign(dispose, { update(options: typeof defaults) {
    inputOptions = options;
    input.update(settings());
  } });
}
