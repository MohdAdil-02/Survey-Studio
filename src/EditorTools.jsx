import React from "react";
import { Undo2, Redo2 } from "lucide-react";

function history(state, action) {
  const { past, current, future } = state;
  if (action === "undo")
    return past.length
      ? {
          past: past.slice(0, -1),
          current: past.at(-1),
          future: [current, ...future],
        }
      : state;
  if (action === "redo")
    return future.length
      ? {
          past: [...past, current],
          current: future[0],
          future: future.slice(1),
        }
      : state;
  const { key, value } = action;
  const next = typeof value === "function" ? value(current[key]) : value;
  return {
    past: [...past.slice(-39), current],
    current: { ...current, [key]: next },
    future: [],
  };
}
export function useDraft(load) {
  const [state, dispatch] = React.useReducer(history, null, () => ({
    past: [],
    current: load(),
    future: [],
  }));
  const setter = (key) => (value) => dispatch({ key, value });
  const controls = (
    <div className="tools">
      <button
        aria-label="Undo"
        title="Undo"
        disabled={!state.past.length}
        onClick={() => dispatch("undo")}
      >
        <Undo2 />
      </button>
      <button
        aria-label="Redo"
        title="Redo"
        disabled={!state.future.length}
        onClick={() => dispatch("redo")}
      >
        <Redo2 />
      </button>
    </div>
  );
  return {
    draft: state.current,
    controls,
    setName: setter("name"),
    setQuestions: setter("questions"),
    setEnd: setter("end"),
    setTheme: setter("theme"),
  };
}
export function reorder(questions, from, to) {
  const order = questions.map((_, i) => i);
  order.splice(to, 0, ...order.splice(from, 1));
  const positions = [];
  order.forEach((old, i) => (positions[old] = i));
  return order.map((old) => ({
    ...questions[old],
    options: questions[old].options.map((o) =>
      o.to && o.to !== "end" ? { ...o, to: String(positions[+o.to]) } : o,
    ),
  }));
}
export function issue(q) {
  if (!q.title.trim()) return "Enter a title.";
  if (!q.button.trim()) return "Enter button text.";
  const labels = q.options?.map((o) => o.label.trim().toLowerCase());
  if (labels?.includes("")) return "Fill in every answer.";
  if (labels && new Set(labels).size !== labels.length)
    return "Give each answer a different label.";
  if (q.redirect === "url" && !q.url.trim())
    return "Enter a redirect URL or choose No redirect.";
  if (q.url && (!URL.canParse(q.url) || !/^https?:\/\//i.test(q.url)))
    return "Enter a valid HTTP or HTTPS address.";
}
export function Presets({ theme, setTheme }) {
  function apply(color, tint) {
    const next = { ...theme };
    for (const key of ["Button", "Thank you button"])
      next[key] = {
        ...theme[key],
        backgroundColor: color,
        borderColor: color,
        color: "#ffffff",
      };
    next.Selected = {
      ...theme.Selected,
      color,
      borderColor: color,
      backgroundColor: tint,
    };
    setTheme(next);
  }
  return (
    <div className="presets">
      {[
        ["Iris", "#6543dc", "#f0ebff"],
        ["Ocean", "#1557b0", "#eaf3ff"],
        ["Forest", "#087158", "#e3f9ef"],
        ["Berry", "#a52560", "#ffeef6"],
      ].map(([name, color, tint]) => (
        <button
          key={name}
          aria-pressed={theme.Button.backgroundColor === color}
          onClick={() => apply(color, tint)}
        >
          <span style={{ background: color }} />
          {name}
        </button>
      ))}
    </div>
  );
}
