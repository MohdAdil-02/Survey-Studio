import React from "react";
export function Field({ label, value, set, list, type = "text", ...props }) {
  return (
    <label className={"field " + type}>
      <span>{label}</span>
      {list ? (
        <select value={value} onChange={(e) => set(e.target.value)}>
          {list.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : type === "checkbox" ? (
        <input
          type={type}
          checked={value}
          onChange={(e) => set(e.target.checked)}
        />
      ) : (
        <input
          {...props}
          type={type}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      )}
    </label>
  );
}

export function Upload({ set, animation = false }) {
  return (
    <label className="field">
      Upload {animation ? "PNG, JPG, GIF or Lottie JSON" : "icon"}
      <input
        type="file"
        accept={".png,.jpg,.jpeg,.gif" + (animation ? ",.json" : "")}
        onChange={async (e) => {
          const file = e.target.files[0];
          if (!file) return;
          if (animation && file.name.toLowerCase().endsWith(".json")) {
            try {
              const data = JSON.parse(await file.text());
              if (!Array.isArray(data.layers)) throw Error();
              set({ data });
            } catch {
              alert("Choose a valid Lottie JSON file.");
            }
          } else if (
            ["image/png", "image/jpeg", "image/gif"].includes(file.type)
          ) {
            const reader = new FileReader();
            reader.onload = () => set({ src: reader.result });
            reader.readAsDataURL(file);
          } else alert("Unsupported format");
        }}
      />
    </label>
  );
}
