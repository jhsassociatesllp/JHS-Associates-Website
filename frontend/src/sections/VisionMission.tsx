import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./VisionMission.css";
import { imageUrl } from "../utils/imageUrl";

/* Values in clockwise order from the top right; the angle is where each slice of the wheel sits. */
const VALUES = [
  { name: "Confidentiality", angle: 30, side: "right" },
  { name: "Accountability", angle: 90, side: "right" },
  { name: "Collaborative", angle: 150, side: "right" },
  { name: "Proactive", angle: 210, side: "left" },
  { name: "Innovation", angle: 270, side: "left" },
  { name: "Integrity", angle: 330, side: "left" },
];

const STANDARDS = [
  {
    name: "Quality",
    points: [
      "Delighting stakeholders by exceeding expectations",
      "Aiming for excellence by maintaining high standards of professional practice and service execution",
      "Displaying high levels of commitment and passion",
    ],
  },
  {
    name: "Objectivity",
    points: [
      "Committing to integrity, independence & accountability aside value to clients as an objective source of assurance",
    ],
  },
  {
    name: "Mutual Trust & Respect",
    points: [
      "Working relationships are based on fulfilling commitments to develop trust",
      "Honesty and integrity as the best business ethics",
      "Transparent dealings",
    ],
  },
  {
    name: "Fairness in Dealings",
    points: [
      "Fairness in dealings with customers, employees and vendors",
      "Open and co-operative dealings with regulators",
    ],
  },
  {
    name: "Result Oriented Approach",
    points: [
      "Analytical thinking coupled with business understanding and problem-solving",
      "Working as a catalyst for improvement through effective assessment of risks",
      "Personalized attention to clients and result orientation",
    ],
  },
];

/* One slice of the values wheel (a thick arc), angles measured clockwise from 12 o'clock. */
function slice(angle: number, radius: number) {
  const point = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return `${(120 + radius * Math.cos(rad)).toFixed(2)} ${(120 + radius * Math.sin(rad)).toFixed(2)}`;
  };
  return `M ${point(angle - 27)} A ${radius} ${radius} 0 0 1 ${point(angle + 27)}`;
}

export default function VisionMission() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeValue, setActiveValue] = useState<string | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // each block rises in, one piece after another, as it comes into view
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((group) => {
        gsap.fromTo(
          group.querySelectorAll("[data-rise]"),
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: { trigger: group, start: "top 80%" },
          }
        );
      });

      // the connecting lines draw themselves
      gsap.utils.toArray<HTMLElement>("[data-draw]").forEach((line) => {
        gsap.fromTo(
          line,
          { clipPath: "inset(0 100% 100% 0)" },
          {
            clipPath: "inset(0 0% 0% 0)",
            duration: 1.6,
            ease: "power2.inOut",
            scrollTrigger: { trigger: line.parentElement, start: "top 78%" },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const valueLabel = (name: string) => (
    <li key={name} data-rise>
      <button
        type="button"
        className={`vision-mission__value${activeValue === name ? " is-active" : ""}`}
        onMouseEnter={() => setActiveValue(name)}
        onMouseLeave={() => setActiveValue(null)}
        onFocus={() => setActiveValue(name)}
        onBlur={() => setActiveValue(null)}
      >
        {name}
      </button>
    </li>
  );

  // listed top to bottom on each side of the wheel
  const rightValues = VALUES.filter((v) => v.side === "right");
  const leftValues = VALUES.filter((v) => v.side === "left").reverse();

  return (
    <section className="vision-mission" ref={sectionRef}>
      {/* VISION & MISSION */}
      <div className="vision-mission__intro" data-reveal>
        <figure className="vision-mission__figure" data-rise>
          <img
            src={imageUrl("visionmission1.webp")}
            alt="Wooden blocks reading Mission, Vision, Values"
            className="vision-mission__image"
          />
        </figure>

        <div className="vision-mission__words">
          <h2 className="vision-mission__title" data-rise>
            OUR VISION
            <br />
            &amp; MISSION
          </h2>

          <div className="vision-mission__statement vision-mission__statement--vision" data-rise>
            <h3 className="vision-mission__subtitle">Our Vision</h3>
            <p className="vision-mission__text">
              To be a globally respected premier assurance &amp; accounting firm that is most preferred in locations we serve.
            </p>
          </div>

          <div className="vision-mission__statement vision-mission__statement--mission" data-rise>
            <h3 className="vision-mission__subtitle">Our Mission</h3>
            <p className="vision-mission__text">
              To nurture people and enable them to offer value to our clients through innovation, technology &amp; responsiveness.
            </p>
          </div>
        </div>
      </div>

      {/* FLOW: how the mission leads to the vision */}
      <div className="vision-mission__flow" data-reveal>
        <span className="vision-mission__flow-line" data-draw aria-hidden="true" />
        <ol className="vision-mission__steps">
          <li className="vision-mission__step" data-rise>
            <span className="vision-mission__node">1</span>
            <strong>Nurture people</strong>
          </li>
          <li className="vision-mission__step" data-rise>
            <span className="vision-mission__node">2</span>
            <strong>Enable them</strong>
          </li>
          <li className="vision-mission__step" data-rise>
            <span className="vision-mission__node">3</span>
            <strong>Offer value to our clients</strong>
            <ul className="vision-mission__means" aria-label="Through">
              <li>Innovation</li>
              <li>Technology</li>
              <li>Responsiveness</li>
            </ul>
          </li>
          <li className="vision-mission__step vision-mission__step--goal" data-rise>
            <span className="vision-mission__node" aria-hidden="true">★</span>
            <strong>Globally respected, most preferred</strong>
            <em>Our Vision</em>
          </li>
        </ol>
      </div>

      {/* VALUES WHEEL */}
      <div className="vision-mission__values" data-reveal>
        <ul className="vision-mission__side vision-mission__side--left">{leftValues.map((v) => valueLabel(v.name))}</ul>

        <div className="vision-mission__wheel" data-rise>
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle className="vision-mission__wheel-orbit" cx="120" cy="120" r="116" />
            {VALUES.map((v, i) => (
              <path
                key={v.name}
                d={slice(v.angle, 88)}
                className={`vision-mission__slice vision-mission__slice--${i % 2 ? "red" : "navy"}${activeValue === v.name ? " is-active" : ""}`}
                onMouseEnter={() => setActiveValue(v.name)}
                onMouseLeave={() => setActiveValue(null)}
              />
            ))}
          </svg>
          <p className="vision-mission__hub">
            Our
            <br />
            Values
          </p>
        </div>

        <ul className="vision-mission__side vision-mission__side--right">{rightValues.map((v) => valueLabel(v.name))}</ul>
      </div>

      {/* JHS GOLD STANDARD SECTION */}
      <div className="gold-standard" data-reveal>
        <div className="gold-standard__header">
          <h2 className="gold-standard__title" data-rise>
            <span className="gold-standard__title-jhs">JHS</span>{" "}
            <span className="gold-standard__title-gold">VALUE</span>{" "}
            <span className="gold-standard__title-standard">STANDARDS</span>
          </h2>
        </div>

        <div className="gold-standard__track">
          <span className="gold-standard__thread" data-draw aria-hidden="true" />
          <ol className="gold-standard__stages">
            {STANDARDS.map((standard) => (
              <li className="gold-standard__stage" key={standard.name} data-rise>
                <div className="gold-standard__seal">
                  <h3>{standard.name}</h3>
                </div>
                <ul className="gold-standard__list">
                  {standard.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
