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

// Treatment tiles, location pills and estimator buttons pre-fill the quiz and bring it into view.
document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-preset-treatment],[data-preset-location]") : null;
  if (!target) return;
  const quiz = document.getElementById("quiz");
  if (!quiz) return;
  event.preventDefault();
  const treatment = target.dataset.presetTreatment;
  const location = target.dataset.presetLocation;
  window.dispatchEvent(new CustomEvent("dq:preset", { detail: { treatment, location } }));
  const group = treatment ? "[data-preset-treatment]" : "[data-preset-location]";
  document.querySelectorAll(group).forEach((el) => el.classList.toggle("is-active", el === target));
  const box = quiz.getBoundingClientRect();
  if (box.top < 60 || box.top > window.innerHeight * 0.6) quiz.scrollIntoView({ behavior: "smooth", block: "start" });
});

// Sticky mobile CTA hides while the quiz itself is on screen.
const cta = document.querySelector<HTMLElement>("[data-mobile-cta]");
const quizCard = document.getElementById("quiz");
if (cta && quizCard && "IntersectionObserver" in window) {
  new IntersectionObserver((entries) => {
    for (const entry of entries) cta.classList.toggle("is-hidden", entry.isIntersecting);
  }, { threshold: 0.15 }).observe(quizCard);
}
