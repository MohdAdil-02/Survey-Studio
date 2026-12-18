# SurveyStudio

[Open the live survey builder](https://survey-studio-iota.vercel.app/) · [GitHub repository](https://github.com/MohdAdil-02/Survey-Studio)

Design a branching survey and try it in an interactive phone preview. Changes appear as you type. Test survey opens a separate run so you can check the logic without moving the editor.

![SurveyStudio editor and live preview](editor.png)

## Quick start

Use Node.js 22.12+ or 24 with npm. From a terminal, run

```sh
git clone https://github.com/MohdAdil-02/Survey-Studio.git
cd Survey-Studio
npm ci
npm run dev
```

Open the local address printed by Vite.

## Build a survey

1. Edit the campaign name. In Content, open Introduction and set the question count. Press Enter or leave the input to apply. Reducing the count asks for confirmation before removing questions.
2. Edit titles, descriptions, answer choices, comments and button labels. Each question keeps at least two answers. Drag questions or use the arrow buttons. Undo and redo keep 40 changes in memory.
3. Choose Next, a later question or Finish beside each answer. Explicit destinations follow reordered questions. Backward links are blocked. In checkbox mode the first selected answer with an explicit destination in list order determines the route.
4. Open Styling to choose a palette and customize the backdrop, typography, spacing, corners, answer layouts, buttons and close icon. Restart the survey to test the display delay.
5. Open Thank you to set the completion message, media and optional HTTP or HTTPS redirect. Use PNG, JPEG, GIF, WebP or self-contained Lottie JSON up to 2 MB. The light Lottie player does not support expressions. Custom close icons accept raster images up to 500 KB.
6. Use Test survey, then Export JSON to download your configuration. One draft is stored per browser origin in local storage. Check the save indicator for storage limits. This frontend does not collect responses or synchronize drafts across devices.

## Tech stack

React 19, JavaScript, CSS and Vite 8. Lucide React supplies icons, Fontsource supplies Inter and lottie-web renders animations. Browser tests use Playwright and Chromium. Vercel serves the production build.

## Folder structure

```text
Survey-Studio/
├── src/
│   ├── components/
│   │   ├── Content.jsx       Question and completion forms
│   │   ├── Controls.jsx      Shared form helpers
│   │   ├── Preview.jsx       Interactive phone and test run
│   │   └── Styling.jsx       Theme controls
│   ├── App.jsx               Campaign state, navigation and storage
│   ├── EditorTools.jsx       History, validation, reordering and palettes
│   ├── defaults.js           Default settings and draft upgrades
│   ├── hills.svg             Phone wallpaper
│   ├── main.jsx              React entry point
│   └── style.css             Responsive layout
├── index.html
├── package.json
├── package-lock.json
├── playwright.config.js
├── survey.spec.js            Browser tests
└── test-server.js            Local preview during tests
```

## Test and deploy

```sh
npm run build
npx playwright install chromium --only-shell
npm test
```

Tests start the production preview on port 5379. Set SURVEY_URL to run them against an existing deployment. To inspect the production build manually, run `npm run preview`.

Vercel builds the main branch with the Vite preset, `npm run build` and output directory `dist`. No application environment variables are required.
