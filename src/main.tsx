import { createRoot } from "react-dom/client";
import { Quiz } from "./components/Quiz";
import { Med2Calculator } from "./components/Med2Calculator";
import { PriceEstimator } from "./components/PriceEstimator";
import { GuideOptIn } from "./components/GuideOptIn";
import "./site.css";

document.querySelectorAll<HTMLElement>("[data-dq-quiz]").forEach((element) => {
  createRoot(element).render(
    <Quiz
      defaultTreatment={element.dataset.treatment || undefined}
      defaultLocation={element.dataset.location || undefined}
      privacyHref={element.dataset.privacy || "privacy/"}
      guideHref={(element.dataset.privacy || "privacy/").replace(/privacy\/$/, "") + "guides/irish-dental-buyers-guide-2026.pdf"}
    />,
  );
});

document.querySelectorAll<HTMLElement>("[data-dq-calc]").forEach((element) => {
  createRoot(element).render(<Med2Calculator />);
});

document.querySelectorAll<HTMLElement>("[data-dq-estimator]").forEach((element) => {
  createRoot(element).render(<PriceEstimator defaultTreatment={element.dataset.treatment || undefined} />);
});

document.querySelectorAll<HTMLElement>("[data-dq-guide]").forEach((element) => {
  createRoot(element).render(
    <GuideOptIn
      base={element.dataset.base ?? ""}
      sourcePage={element.dataset.source || window.location.pathname}
      defaultTreatment={element.dataset.treatment || undefined}
    />,
  );
});
