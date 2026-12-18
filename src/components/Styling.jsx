import React from "react";
const choices = {
  fontFamily: ["Inter Variable", "Arial", "Georgia", "Verdana", "Courier New"],
  fontWeight: [100, 200, 300, 400, 500, 600, 700, 800, 900],
  fontStyle: ["normal", "italic"],
  textDecoration: ["none", "underline"],
  textAlign: ["left", "center", "right"],
  positionInRow: ["left", "center", "right"],
  layout: ["Radio", "Checkbox", "Filled", "Grid"],
  variant: ["Circle", "Square", "Rounded", "Character", "Upload"],
};
const labels = {
  opacity: "Backdrop opacity (%)",
  width: "Width (%)",
  delay: "Delay (seconds)",
  positionInRow: "Button position",
  variant: "Close style",
  icon: "Character",
  fullWidth: "Occupy full width",
};
async function upload(file, change) {
  if (!file) return;
  if (
    file.size > 500000 ||
    !["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)
  )
    return alert("Use a PNG, JPEG, WebP or GIF up to 500 KB.");
  try {
    const bitmap = await createImageBitmap(file);
    bitmap.close();
    const reader = new FileReader();
    reader.onload = () => change(reader.result);
    reader.readAsDataURL(file);
  } catch {
    alert("Choose a valid image.");
  }
}
function settingName(key, group) {
  if (group === "Close")
    return (
      {
        color: "Cross color",
        backgroundColor: "Fill color",
        borderColor: "Stroke color",
        fontSize: "Icon size",
      }[key] ||
      labels[key] ||
      key.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())
    );
  return labels[key] || key.replace(/[A-Z]/g, (c) => " " + c.toLowerCase());
}
export default function Styling({ theme, setTheme }) {
  return Object.entries(theme).map(([group, values]) => {
    function patch(changes) {
      setTheme((prev) => ({
        ...prev,
        [group]: { ...prev[group], ...changes },
      }));
    }
    return (
      <details key={group}>
        <summary>{group}</summary>
        {values.fontFamily && (
          <div className="tools formatting">
            {Object.entries({
              Bold: ["fontWeight", 700, 400],
              Italic: ["fontStyle", "italic", "normal"],
              Underline: ["textDecoration", "underline", "none"],
            }).map(([name, [key, on, off]]) => {
              const active =
                key === "fontWeight" ? values[key] >= 700 : values[key] === on;
              return (
                <button
                  key={key}
                  title={name}
                  aria-label={name}
                  aria-pressed={active}
                  onClick={() => patch({ [key]: active ? off : on })}
                >
                  {name[0]}
                </button>
              );
            })}
          </div>
        )}
        {Object.entries(values).map(([key, value]) => {
          const change = (v) => patch({ [key]: v });
          if (key === "icon" && values.variant !== "Character") return null;
          if (key === "customIcon")
            return values.variant === "Upload" ? (
              <div key={key}>
                <label>
                  Upload custom cross icon
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg,image/gif"
                    onChange={(e) => upload(e.target.files[0], change)}
                  />
                </label>
                {value && (
                  <button onClick={() => change("")}>Remove icon</button>
                )}
              </div>
            ) : null;
          const min = ["fontSize", "width", "height"].includes(key) ? 1 : 0;
          const max =
            {
              opacity: 100,
              width: 100,
              borderWidth: 20,
              fontSize: 96,
              delay: 600,
            }[key] ?? (key.startsWith("margin") ? 100 : 600);
          return (
            <label className="setting" key={key}>
              {settingName(key, group)}
              {choices[key] ? (
                <select
                  value={value}
                  onChange={(e) =>
                    change(
                      key === "fontWeight"
                        ? Number(e.target.value)
                        : e.target.value,
                    )
                  }
                >
                  {choices[key].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              ) : typeof value === "boolean" ? (
                <input
                  type="checkbox"
                  checked={value}
                  onChange={(e) => change(e.target.checked)}
                />
              ) : typeof value === "number" ? (
                <input
                  type="number"
                  min={min}
                  max={max}
                  disabled={key === "width" && values.fullWidth}
                  value={value}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) =>
                    change(Math.max(min, Math.min(max, +e.target.value)))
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
    );
  });
}
