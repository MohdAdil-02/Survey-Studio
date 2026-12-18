import React, { useState, useEffect, useRef } from "react";
function Media({ end, style }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!end.animation) return;
    let active = true,
      player;
    import("lottie-web/build/player/lottie_light.js").then(
      ({ default: lottie }) => {
        if (active)
          player = lottie.loadAnimation({
            container: ref.current,
            renderer: "svg",
            loop: true,
            autoplay: true,
            animationData: structuredClone(end.animation),
          });
      },
    );
    return () => {
      active = false;
      player?.destroy();
    };
  }, [end.animation]);
  const size = {
    ...style,
    width: style.width + "%",
    objectFit: "contain",
    display: "block",
    marginInline: "auto",
    overflow: "hidden",
  };
  return end.image ? (
    <img alt="" src={end.image} style={size} />
  ) : end.animation ? (
    <div ref={ref} style={size} />
  ) : null;
}
export default function Preview({
  questions,
  page,
  setPage,
  end,
  theme: t,
  run,
}) {
  const [selected, setSelected] = useState([]);
  const [closed, close] = useState(false);
  const { delay, opacity, ...card } = t.Appearance;
  const [waiting, wait] = useState(run > 0 && delay > 0);
  useEffect(() => {
    const id = setTimeout(() => wait(false), delay * 1000);
    return () => clearTimeout(id);
  }, [delay]);
  const q = questions[page],
    data = q || end;
  const layout = t.Options.layout;
  useEffect(() => {
    setSelected([]);
    close(false);
  }, [page, layout, questions.length, q?.options.length]);
  const button = q ? t.Button : t["Thank you button"];
  function next() {
    if (!q) {
      if (end.url) {
        try {
          const url = new URL(end.url);
          if (["https:", "http:"].includes(url.protocol)) {
            window.open(url.href, "_blank", "noopener,noreferrer");
            return;
          }
        } catch {}
        alert("Enter a full HTTP or HTTPS URL.");
        return;
      }
      close(true);
      return;
    }
    const target = q.options.find((o, i) => selected.includes(i) && o.to)?.to;
    const dest =
      target === "end" ? questions.length : target ? Number(target) : page + 1;
    if (dest === questions.length && !end.enabled) close(true);
    else setPage(dest);
  }
  return (
    <div className="phone">
      <div className="clock">
        9:41 <span>▮▮▮ ▰</span>
      </div>
      <div
        className="screen"
        style={{ backgroundColor: "rgba(25,25,60," + opacity / 100 + ")" }}
      >
        {waiting ? (
          "Opening…"
        ) : closed ? (
          <button
            onClick={() => {
              close(false);
              setPage(0);
              setSelected([]);
            }}
          >
            Open survey
          </button>
        ) : (
          <article key={page} style={card}>
            {q && <progress max={questions.length} value={page + 1} />}
            <div className="bar">
              <small>
                {q
                  ? "Question " + (page + 1) + " of " + questions.length
                  : end.enabled
                    ? "✓"
                    : "Disabled · editing only"}
              </small>
              <button
                aria-label="Close"
                style={t.Close}
                onClick={() => close(true)}
              >
                {t.Close.icon}
              </button>
            </div>
            {!q && <Media end={end} style={t.Media} />}
            <h2 style={q ? t.Title : t["Thank you title"]}>{data.title}</h2>
            <p style={q ? t.Subtitle : t["Thank you subtitle"]}>
              {data.description}
            </p>
            {q && (
              <>
                <div className={layout === "Grid" ? "grid" : ""}>
                  {q.options.map((o, i) => {
                    const on = selected.includes(i),
                      multi = layout === "Checkbox";
                    return (
                      <button
                        key={i}
                        aria-pressed={on}
                        className="answer"
                        style={on ? t.Selected : t.Unselected}
                        onClick={() =>
                          setSelected(
                            multi
                              ? on
                                ? selected.filter((x) => x !== i)
                                : [...selected, i]
                              : [i],
                          )
                        }
                      >
                        {multi
                          ? on
                            ? "☑ "
                            : "☐ "
                          : layout === "Radio"
                            ? on
                              ? "◉ "
                              : "○ "
                            : on
                              ? "✓ "
                              : ""}
                        {o.label}
                      </button>
                    );
                  })}
                </div>
                {q.comments && (
                  <textarea
                    key={page}
                    style={t.Comments}
                    aria-label="Additional comments"
                    placeholder="Additional comments"
                  />
                )}
              </>
            )}
            <button
              disabled={(!!q && !selected.length) || !data.button.trim()}
              onClick={next}
              style={{ ...button, width: button.width + "%" }}
            >
              {data.button}
            </button>
          </article>
        )}
      </div>
    </div>
  );
}
