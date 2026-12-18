import React, { useState, useEffect, useRef } from "react";

function CloseButton({ settings, onClose }) {
  const { enabled, variant, customIcon, icon, fontSize, ...style } = settings;
  if (!enabled) return null;
  const size = fontSize + 8;
  return (
    <button
      aria-label="Close"
      onClick={onClose}
      style={{
        ...style,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        borderStyle: "solid",
        borderRadius:
          variant === "Square" ? 0 : variant === "Rounded" ? 8 : "50%",
        width: size,
        height: size,
        fontSize,
        lineHeight: 1,
      }}
    >
      {variant === "Upload" && customIcon ? (
        <img
          src={customIcon}
          alt=""
          width={fontSize}
          height={fontSize}
          style={{ objectFit: "contain" }}
        />
      ) : variant === "Character" ? (
        icon
      ) : (
        "×"
      )}
    </button>
  );
}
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
    maxWidth: "100%",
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
  const { delay, opacity, backdropColor, ...card } = t.Appearance;
  const [waiting, wait] = useState(run > 0 && delay > 0);
  useEffect(() => {
    const id = setTimeout(() => wait(false), delay * 1000);
    return () => clearTimeout(id);
  }, [delay]);
  const q = questions[page],
    data = q || end;
  const { layout, bulletSpacing, optionSpacing, height, ...radii } = t.Options;
  useEffect(() => {
    setSelected([]);
    close(false);
  }, [page, layout, questions.length, q?.options.length]);
  const {
    height: buttonHeight,
    fullWidth,
    width,
    positionInRow,
    marginLeft,
    marginRight,
    ...button
  } = q ? t.Button : t["Thank you button"];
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
        style={{
          backgroundColor:
            backdropColor +
            Math.round((255 * opacity) / 100)
              .toString(16)
              .padStart(2, "0"),
        }}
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
              <CloseButton settings={t.Close} onClose={() => close(true)} />
            </div>
            {!q && (
              <div className="mediaFrame">
                <Media end={end} style={t.Media} />
              </div>
            )}
            <h2 style={q ? t.Title : t["Thank you title"]}>{data.title}</h2>
            <p style={q ? t.Subtitle : t["Thank you subtitle"]}>
              {data.description}
            </p>
            {q && (
              <>
                <div
                  className={"answers " + layout}
                  style={{ gap: optionSpacing, marginBottom: optionSpacing }}
                >
                  {q.options.map((o, i) => {
                    const on = selected.includes(i),
                      multi = layout === "Checkbox";
                    return (
                      <button
                        key={i}
                        aria-pressed={on}
                        className="answer"
                        style={{
                          ...radii,
                          ...(on ? t.Selected : t.Unselected),
                          minHeight: height,
                        }}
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
                        {(multi || layout === "Radio") && (
                          <span
                            aria-hidden="true"
                            style={{ marginRight: bulletSpacing }}
                          >
                            {multi ? (on ? "☑" : "☐") : on ? "◉" : "○"}
                          </span>
                        )}
                        {layout === "Grid" && on ? "✓ " : ""}
                        {o.label}
                      </button>
                    );
                  })}
                </div>
                {q.comments && (
                  <textarea
                    key={page}
                    style={{
                      ...t.Comments,
                      width:
                        "calc(100% - " +
                        (t.Comments.marginLeft + t.Comments.marginRight) +
                        "px)",
                    }}
                    aria-label="Additional comments"
                    placeholder="Additional comments"
                  />
                )}
              </>
            )}
            <div
              className="cta"
              style={{ marginLeft, marginRight, justifyContent: positionInRow }}
            >
              <button
                disabled={(!!q && !selected.length) || !data.button.trim()}
                onClick={next}
                style={{
                  ...button,
                  minHeight: buttonHeight,
                  width: fullWidth ? "100%" : width + "%",
                }}
              >
                {data.button}
              </button>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
