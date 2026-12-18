import React from "react";
const choices = {
  fontFamily: ["Inter Variable", "Arial", "Georgia", "Verdana", "Courier New"],
  fontStyle: ["normal", "italic"],
  textAlign: ["left", "center", "right"],
  layout: ["Radio", "Checkbox", "Filled", "Grid"],
};
export default function Styling({ theme, setTheme }) {
  return Object.entries(theme).map(([group, values]) => (
    <details key={group}>
      <summary>{group}</summary>
      {Object.entries(values).map(([key, value]) => {
        const change = (v) =>
          setTheme({ ...theme, [group]: { ...values, [key]: v } });
        return (
          <label className="setting" key={key}>
            {key.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())}
            {["opacity", "width"].includes(key)
              ? " (%)"
              : key === "delay"
                ? " (seconds)"
                : ""}
            {choices[key] ? (
              <select value={value} onChange={(e) => change(e.target.value)}>
                {choices[key].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ) : typeof value === "number" ? (
              <input
                type="number"
                min="0"
                value={value}
                onChange={(e) =>
                  change(
                    Math.max(
                      0,
                      Math.min(
                        ["opacity", "width"].includes(key) ? 100 : 600,
                        +e.target.value,
                      ),
                    ),
                  )
                }
              />
            ) : (
              <input
                type={key === "icon" ? "text" : "color"}
                value={value}
                onChange={(e) => change(e.target.value)}
              />
            )}
          </label>
        );
      })}
    </details>
  ));
}
