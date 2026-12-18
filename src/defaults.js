export function question(i) {
  const titles = [
    "How was your visit?",
    "Was it easy to find what you needed?",
    "Would you recommend us?",
  ];
  const labels = i ? ["Yes", "No"] : ["Excellent", "Good", "Fair", "Poor"];
  return {
    title: titles[i] || "Question " + (i + 1),
    description: "Select the option that fits best.",
    comments: false,
    button: "Continue",
    options: labels.map((label) => ({ label, to: "" })),
  };
}
export const thanks = {
  enabled: true,
  title: "Thank you!",
  description: "Your feedback helps us improve.",
  button: "Done",
  redirect: "none",
  url: "",
};

const margins = {
  marginTop: 6,
  marginBottom: 10,
  marginLeft: 0,
  marginRight: 0,
};
function corners(n) {
  return {
    borderTopLeftRadius: n,
    borderTopRightRadius: n,
    borderBottomLeftRadius: n,
    borderBottomRightRadius: n,
  };
}
const font = {
  fontFamily: "Inter Variable",
  fontSize: 14,
  fontWeight: 400,
  fontStyle: "normal",
  textDecoration: "none",
  color: "#21283e",
  textAlign: "left",
};
const title = { ...font, ...margins, fontWeight: 700, fontSize: 23 };
const subtitle = { ...font, ...margins, color: "#677089" };
const option = {
  ...font,
  backgroundColor: "#ffffff",
  borderColor: "#dde1eb",
  borderWidth: 1,
};
const button = {
  ...option,
  ...margins,
  ...corners(10),
  fullWidth: true,
  width: 100,
  height: 46,
  positionInRow: "center",
  fontWeight: 600,
  textAlign: "center",
  backgroundColor: "#6746e8",
  color: "#ffffff",
  borderColor: "#6746e8",
};
export const initialStyle = {
  Appearance: {
    backgroundColor: "#ffffff",
    ...corners(22),
    delay: 0,
    backdropColor: "#19193c",
    opacity: 4,
  },
  Title: title,
  Subtitle: subtitle,
  Options: {
    layout: "Radio",
    height: 44,
    bulletSpacing: 8,
    optionSpacing: 10,
    ...corners(10),
  },
  Unselected: option,
  Selected: {
    ...option,
    color: "#4534cc",
    backgroundColor: "#eeecff",
    borderColor: "#6746e8",
  },
  Comments: { ...option, ...margins, borderRadius: 10 },
  Button: button,
  Close: {
    enabled: true,
    variant: "Circle",
    customIcon: "",
    icon: "×",
    fontSize: 20,
    color: "#41465b",
    backgroundColor: "#f1f2f7",
    borderColor: "#f1f2f7",
    borderWidth: 1,
    ...margins,
    marginTop: 0,
    marginBottom: 0,
  },
  Media: { width: 75, height: 110, ...margins, borderRadius: 10 },
  "Thank you title": { ...title, fontSize: 24, textAlign: "center" },
  "Thank you subtitle": { ...subtitle, textAlign: "center" },
  "Thank you button": button,
};
// Keep saved drafts usable when new controls are added.
export function upgrade(draft) {
  const theme = {};
  for (const [group, defaults] of Object.entries(initialStyle)) {
    const old = draft.theme[group] || {};
    const radius =
      group === "Options"
        ? draft.theme.Unselected?.borderRadius
        : old.borderRadius;
    const values = {
      ...defaults,
      ...(radius == null ? {} : corners(radius)),
      ...old,
    };
    theme[group] = Object.fromEntries(
      Object.keys(defaults).map((k) => [k, values[k]]),
    );
    if ("fullWidth" in defaults && old.width != null && old.fullWidth == null)
      theme[group].fullWidth = old.width === 100;
  }
  if (
    !draft.theme.Close?.variant &&
    draft.theme.Close?.icon &&
    draft.theme.Close.icon !== "×"
  )
    theme.Close.variant = "Character";
  return {
    ...draft,
    theme,
    end: { redirect: draft.end.url ? "url" : "none", ...draft.end },
  };
}
