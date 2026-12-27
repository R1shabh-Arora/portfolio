/** Build-time entry used by scripts/prerender.mjs. Never sent to the browser. */
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import App from "./App";
import ProjectPage from "./components/ProjectPage";
import { caseStudies, caseStudyPath } from "./data/caseStudies";

export const renderHome = () => renderToStaticMarkup(<App />);

export const projectPages = caseStudies.map((study) => ({
  ...study,
  path: caseStudyPath(study.slug),
  html: renderToStaticMarkup(<ProjectPage study={study} />),
}));
