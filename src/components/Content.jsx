import { Trash2, Plus } from "lucide-react";
import React from "react";

function nextAnswerLabel(options) {
  const used = new Set(options.map(({ label }) => label.trim().toLowerCase()));
  let number = options.length + 1;
  while (used.has("new answer " + number)) number++;
  return "New answer " + number;
}

export default function Content({ questions, page, end, setEnd, update }) {
  const q = questions[page];
  const data = q || end;
  const change = (patch) => (q ? update(patch) : setEnd({ ...end, ...patch }));
  function field(key, label, type = "text") {
    return (
      <label>
        {label}
        <input
          type={type}
          value={data[key]}
          onChange={(e) => change({ [key]: e.target.value })}
        />
      </label>
    );
  }
  function edit(i, patch) {
    update({
      options: q.options.map((o, j) => (i === j ? { ...o, ...patch } : o)),
    });
  }
  return (
    <>
      {!q && (
        <>
          <label>
            <input
              type="checkbox"
              checked={end.enabled}
              onChange={() => change({ enabled: !end.enabled })}
            />{" "}
            Show after survey
          </label>
          <label>
            Image, GIF or Lottie JSON
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,.json"
              onChange={async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                e.target.value = "";
                if (file.size > 2000000)
                  return alert("Choose a file under 2 MB.");
                try {
                  if (file.name.toLowerCase().endsWith(".json")) {
                    const animation = JSON.parse(await file.text());
                    if (
                      !Array.isArray(animation.layers) ||
                      !animation.w ||
                      !animation.h ||
                      animation.assets?.some(
                        (a) => a.p && !a.p.startsWith("data:image/"),
                      )
                    )
                      throw Error();
                    setEnd((old) => ({ ...old, animation, image: null }));
                  } else {
                    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type))
                      return alert("Use PNG, JPEG, GIF or WebP.");
                    const reader = new FileReader();
                    reader.onload = () =>
                      setEnd((old) => ({
                        ...old,
                        image: reader.result,
                        animation: null,
                      }));
                    reader.readAsDataURL(file);
                  }
                } catch {
                  alert("Choose a valid Lottie JSON file.");
                }
              }}
            />
          </label>
          <button onClick={() => change({ image: null, animation: null })}>
            Remove media
          </button>
        </>
      )}
      {field("title", "Title")}
      {field("description", "Description")}
      {q ? (
        <>
          <h3>
            Answer options <small>Go to</small>
          </h3>
          {q.options.map((o, i) => (
            <div className="row" key={i}>
              <input
                aria-label={"Answer " + (i + 1)}
                value={o.label}
                onChange={(e) => edit(i, { label: e.target.value })}
              />
              <select
                aria-label={"Go to for answer " + (i + 1)}
                value={o.to}
                onChange={(e) => edit(i, { to: e.target.value })}
              >
                <option value="">Next</option>
                {questions.map(
                  (_, j) =>
                    j > page && (
                      <option key={j} value={j}>
                        Q{j + 1}
                      </option>
                    ),
                )}
                <option value="end">Finish</option>
              </select>
              <button
                aria-label="Delete answer"
                disabled={q.options.length <= 2}
                onClick={() =>
                  update({ options: q.options.filter((_, j) => j !== i) })
                }
              >
                <Trash2 />
              </button>
            </div>
          ))}
          <button
            onClick={() =>
              update({
                options: [
                  ...q.options,
                  { label: nextAnswerLabel(q.options), to: "" },
                ],
              })
            }
          >
            <Plus /> Add answer
          </button>
          <label>
            <input
              type="checkbox"
              checked={q.comments}
              onChange={() => change({ comments: !q.comments })}
            />{" "}
            Additional comments
          </label>
        </>
      ) : (
        <>
          <label>
            Redirect action
            <select
              value={end.redirect}
              onChange={(e) => change({ redirect: e.target.value, url: "" })}
            >
              <option value="none">No redirect</option>
              <option value="url">Open URL</option>
            </select>
          </label>
          {end.redirect === "url" &&
            field("url", "Redirect URL (https://…)", "url")}
        </>
      )}
      {field("button", "Button text")}
    </>
  );
}
