import { useDraft, reorder, issue, Presets } from "./EditorTools";
import { ArrowUp, ArrowDown } from "lucide-react";
import React, { useState } from "react";
import { question, thanks, initialStyle, upgrade } from "./defaults";
import Content from "./components/Content";
import Styling from "./components/Styling";
import Preview from "./components/Preview";

import {
  Layers,
  CheckCheck,
  Download,
  Play,
  Plus,
  Flag,
  AlignLeft,
  Palette,
  RotateCcw,
  X,
  Trash2,
  Smartphone,
} from "lucide-react";
const storageKey = "survey-studio.v2";
function load() {
  try {
    const draft = JSON.parse(localStorage.getItem(storageKey));
    if (draft?.questions?.length && draft.theme && draft.end)
      return upgrade(draft);
  } catch {}
  return {
    questions: Array.from({ length: 3 }, (_, i) => question(i)),
    end: thanks,
    theme: initialStyle,
    name: "Customer feedback",
  };
}
export default function App() {
  const { draft, controls, setName, setTheme, setEnd, setQuestions } =
    useDraft(load);
  const { name, questions, theme, end } = draft;
  const [status, save] = useState("");
  const [index, setPage] = useState(0);
  const page = Math.min(index, questions.length);

  function resize(count) {
    if (count === questions.length) return;
    if (
      count < questions.length &&
      !confirm("Remove questions after " + count + " and reset links to them?")
    )
      return;
    setQuestions(
      Array.from({ length: count }, (_, i) =>
        questions[i]
          ? {
              ...questions[i],
              options: questions[i].options.map((o) =>
                Number(o.to) >= count ? { ...o, to: "" } : o,
              ),
            }
          : question(i),
      ),
    );
    setPage(Math.min(page, count - 1));
  }
  const drag = React.useRef(null);
  function move(from, to) {
    if (from == null || from === to || to >= questions.length) return;
    const next = reorder(questions, from, to);
    if (next.some((q, i) => q.options.some((o) => o.to && Number(o.to) <= i))) {
      alert(
        "This move would send an answer backward. Change its destination first.",
      );
      return;
    }
    setQuestions(next);
    setPage(to);
  }
  const [tab, setTab] = useState("Content");
  const [run, restart] = useState(0);
  const [testPage, test] = useState(0);
  const dialog = React.useRef(null);
  React.useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(draft));
      save("Saved locally");
    } catch {
      save("Not saved · export a copy");
    }
  }, [draft]);
  function remove() {
    if (!confirm("Delete this question and reset links to it?")) return;
    setQuestions(
      questions
        .filter((_, i) => i !== page)
        .map((q) => ({
          ...q,
          options: q.options.map((o) => ({
            ...o,
            to:
              o.to === String(page)
                ? ""
                : Number(o.to) > page
                  ? String(+o.to - 1)
                  : o.to,
          })),
        })),
    );
    setPage(Math.min(page, questions.length - 2));
  }
  function exportDraft() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }),
    );
    a.download = (name.trim() || "survey") + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  React.useEffect(() => {
    const rail = document.querySelector(".rail");
    const current = rail.querySelector(".chosen");
    if (rail.scrollWidth > rail.clientWidth)
      rail.scrollLeft = current.offsetLeft - 20;
    else if (
      current.offsetTop - rail.offsetTop >
        rail.clientHeight + rail.scrollTop - 70 ||
      current.offsetTop - rail.offsetTop < rail.scrollTop
    )
      rail.scrollTop = current.offsetTop - rail.offsetTop - 30;
  }, [page]);
  const pages = [...questions, end];
  const error = pages.findIndex(
    (q, i) => (i < questions.length || end.enabled) && issue(q),
  );
  function validate() {
    if (error < 0) return true;
    setPage(error);
    setTab("Content");
    return false;
  }
  return (
    <>
      <header>
        <b>
          <i>
            <Layers />
          </i>
          SurveyStudio
        </b>
        <input
          aria-label="Survey name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {controls}
        <small role="status">
          <CheckCheck />
          {status}
        </small>
        <button
          onClick={() => {
            if (validate()) {
              test(0);
              restart(run + 1);
              dialog.current.showModal();
            }
          }}
        >
          <Play />
          Test survey
        </button>
        <button className="primary" onClick={() => validate() && exportDraft()}>
          <Download />
          Export JSON
        </button>
      </header>
      <main>
        <div className="rail">
          <div className="bar">
            <h3>Survey flow</h3>
            <span>{questions.length}</span>
          </div>
          {pages.map((item, i) => (
            <button
              draggable={i < questions.length}
              onDragStart={(e) => {
                drag.current = i;
                e.dataTransfer.setData("text/plain", String(i));
              }}
              onDragEnd={() => (drag.current = null)}
              onDragOver={(e) => {
                if (i < questions.length) e.preventDefault();
              }}
              onDrop={(e) => {
                e.preventDefault();
                move(drag.current, i);
                drag.current = null;
              }}
              className={page === i ? "chosen" : ""}
              key={i}
              onClick={() => setPage(i)}
            >
              <i>{i === questions.length ? <Flag /> : i + 1}</i>
              <div>
                {i === questions.length ? "Thank you" : "Question " + (i + 1)}
                <small>{item.title || "Untitled"}</small>
              </div>
            </button>
          ))}
          <button
            className="add"
            onClick={() => {
              setQuestions([...questions, question(questions.length)]);
              setPage(questions.length);
              setTab("Content");
            }}
          >
            <Plus />
            Add question
          </button>
        </div>
        <section id="editor">
          <nav>
            <a href="#preview">Preview ↓</a>
            {["Content", "Styling"].map((t, i) => (
              <button
                key={t}
                className={tab === t ? "active" : ""}
                onClick={() => setTab(t)}
              >
                {i ? <Palette /> : <AlignLeft />}
                {t}
              </button>
            ))}
          </nav>
          {tab === "Content" && (
            <details className="intro">
              <summary>
                Introduction{" "}
                <small>
                  {questions.length}{" "}
                  {questions.length === 1 ? "question" : "questions"}
                </small>
              </summary>
              <label>
                Number of survey questions
                <input
                  key={questions.length}
                  type="number"
                  min="1"
                  max="500"
                  defaultValue={questions.length}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  onBlur={(e) => {
                    const input = e.currentTarget;
                    if (input.value && input.validity.valid)
                      resize(+input.value);
                    input.value = questions.length;
                  }}
                />
              </label>
              <small>
                Enter 1–500 and press Enter or leave the field. Each question
                gets its own page.
              </small>
            </details>
          )}
          <div className="bar">
            <h2>{questions[page] ? "Question " + (page + 1) : "Thank you"}</h2>
            {questions[page] && (
              <div className="tools">
                <button
                  title="Move up"
                  aria-label="Move up"
                  disabled={!page}
                  onClick={() => move(page, page - 1)}
                >
                  <ArrowUp />
                </button>
                <button
                  title="Move down"
                  aria-label="Move down"
                  disabled={page === questions.length - 1}
                  onClick={() => move(page, page + 1)}
                >
                  <ArrowDown />
                </button>
                <button
                  aria-label="Delete question"
                  disabled={questions.length === 1}
                  onClick={remove}
                >
                  <Trash2 />
                </button>
              </div>
            )}
          </div>
          {issue(pages[page]) && <p role="alert">{issue(pages[page])}</p>}{" "}
          {tab === "Content" ? (
            <Content
              key={page}
              {...{ questions, page, end, setEnd }}
              update={(patch) =>
                setQuestions(
                  questions.map((q, i) =>
                    i === page ? { ...q, ...patch } : q,
                  ),
                )
              }
            />
          ) : (
            <>
              <Presets {...{ theme, setTheme }} />
              <Styling {...{ theme, setTheme }} />
            </>
          )}
        </section>

        <aside id="preview">
          <div className="bar">
            <a href="#editor">Edit ↑</a>
            <strong>
              <Smartphone />
              Live preview
            </strong>
            <button
              onClick={() => {
                setPage(0);
                restart(run + 1);
              }}
            >
              <RotateCcw />
              Restart
            </button>
          </div>
          <Preview
            key={run}
            {...{ questions, page, setPage, end, theme, run }}
          />
        </aside>
      </main>
      <dialog ref={dialog}>
        <div className="bar">
          <strong>Test survey</strong>
          <button aria-label="Exit test" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        <Preview
          key={run}
          questions={questions}
          page={testPage}
          setPage={test}
          end={end}
          theme={theme}
          run={run}
        />
      </dialog>
    </>
  );
}
