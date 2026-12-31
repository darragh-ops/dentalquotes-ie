import { createRoot } from "react-dom/client";
import { Quiz } from "./components/Quiz";
import { Med2Calculator } from "./components/Med2Calculator";
import { PriceEstimator } from "./components/PriceEstimator";
import "./site.css";

document.querySelectorAll<HTMLElement>("[data-dq-quiz]").forEach((element) => {
  createRoot(element).render(
    <Quiz
      defaultTreatment={element.dataset.treatment || undefined}
      defaultLocation={element.dataset.location || undefined}
      privacyHref={element.dataset.privacy || "privacy/"}
    />,
  );
});

document.querySelectorAll<HTMLElement>("[data-dq-calc]").forEach((element) => {
  createRoot(element).render(<Med2Calculator />);
});

document.querySelectorAll<HTMLElement>("[data-dq-estimator]").forEach((element) => {
  createRoot(element).render(<PriceEstimator defaultTreatment={element.dataset.treatment || undefined} />);
});
