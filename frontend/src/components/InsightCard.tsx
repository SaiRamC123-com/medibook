import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { insightSlides } from "../data";

export default function InsightCard() {
  const [slide, setSlide] = useState(0);
  const current = insightSlides[slide];
  const goTo = (direction: number) => {
    setSlide((index) => (index + direction + insightSlides.length) % insightSlides.length);
  };

  return (
    <section className="insight-card">
      <div className="insight-top">
        <span className="insight-label"><Sparkles size={13} /> YOUR WEEKLY INSIGHT</span>
        <div className="insight-arrows">
          <button aria-label="Previous insight" onClick={() => goTo(-1)} type="button"><ChevronLeft size={15} /></button>
          <button aria-label="Next insight" onClick={() => goTo(1)} type="button"><ChevronRight size={15} /></button>
        </div>
      </div>
      <div className="insight-content" key={slide}>
        <strong className="insight-value">{current.value}</strong>
        <p className="insight-title">{current.title}</p>
        <p className="insight-description">{current.description}</p>
      </div>
      <div className="insight-bottom">
        <div className="insight-progress" role="group" aria-label="Insight slides">
          {insightSlides.map((item, index) => (
            <button
              key={item.value}
              aria-label={`Show insight ${index + 1}`}
              aria-pressed={slide === index}
              className={slide === index ? "current" : ""}
              onClick={() => setSlide(index)}
              type="button"
            />
          ))}
        </div>
        <span>{String(slide + 1).padStart(2, "0")} / {String(insightSlides.length).padStart(2, "0")}</span>
      </div>
    </section>
  );
}
