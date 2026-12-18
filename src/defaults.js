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
  url: "",
};
const font = {
  fontFamily: "Inter Variable",
  fontSize: 14,
  color: "#21283e",
  textAlign: "left",
  fontStyle: "normal",
  marginTop: 6,
  marginBottom: 10,
};
const option = {
  ...font,
  backgroundColor: "#ffffff",
  borderColor: "#dde1eb",
  borderRadius: 10,
  marginTop: 0,
};
const button = {
  ...option,
  width: 100,
  height: 46,
  textAlign: "center",
  backgroundColor: "#6746e8",
  color: "#ffffff",
  borderColor: "#6746e8",
};
export const initialStyle = {
  Appearance: {
    backgroundColor: "#ffffff",
    borderRadius: 22,
    delay: 0,
    opacity: 4,
  },
  Title: { ...font, fontSize: 23 },
  Subtitle: { ...font, color: "#677089" },
  Options: { layout: "Radio" },
  Unselected: option,
  Selected: {
    ...option,
    color: "#4534cc",
    backgroundColor: "#eeecff",
    borderColor: "#6746e8",
  },
  Comments: option,
  Button: button,
  Close: {
    icon: "×",
    fontSize: 20,
    color: "#41465b",
    backgroundColor: "#f1f2f7",
    marginTop: 0,
    marginRight: 0,
  },
  Media: { width: 75, height: 110, marginBottom: 10, borderRadius: 10 },
  "Thank you title": { ...font, fontSize: 24, textAlign: "center" },
  "Thank you subtitle": { ...font, textAlign: "center" },
  "Thank you button": button,
};
