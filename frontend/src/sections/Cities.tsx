import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./Cities.css";
import { imageUrl } from '../utils/imageUrl'
import { SHOW_GLOBAL_OFFICE } from '../data/features'

const citiesList = [
  {
    name: "Maharashtra",
    slug: "mumbai",
    address: "Mumbai, Headquarters, Andheri",
    image: imageUrl('Mumbai.webp'),
  },
  {
    name: "Delhi",
    slug: "delhi",
    address: "Delhi",
    image: imageUrl('Dehli.webp'),
  },
  {
    name: "Gujarat",
    slug: "gujarat",
    address: "Vadodara",
    image: imageUrl('Ahmedabad.webp'),
  },
  {
    name: "Global",
    slug: "global",
    address: "International",
    image: imageUrl('Global.webp'),
  },
  {
    name: "Karnataka",
    slug: "bengaluru",
    address: "Bengaluru",
    image: imageUrl('Bangaluru.webp'),
  },

  {
    name: "Telangana",
    slug: "hyderabad",
    address: "Hyderabad",
    image: imageUrl('Hyderabad.webp'),
  },
  {
    name: "Tamil Nadu",
    slug: "chennai",
    address: "Chennai",
    image: imageUrl('Chennai.webp'),
  },
  {
    name: "West Bengal",
    slug: "kolkata",
    address: "Kolkata",
    image: imageUrl('Kolkata.webp'),
  }
];

const shownCities = citiesList.filter((city) => SHOW_GLOBAL_OFFICE || city.slug !== "global");

export default function Cities() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      // Header animation
      gsap.fromTo(
        ".cities__header",
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
          },
        }
      );

      // Cards stagger animation
      gsap.fromTo(
        cardsRef.current,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".cities__grid",
            start: "top 85%",
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className="cities" ref={sectionRef}>
      <div className="cities__container">
        <div className="cities__header">
          <span className="cities__eyebrow">Our Presence</span>
          <h2 className="cities__headline">
            Connecting expertise <br /> across multiple cities.
          </h2>
          <p className="cities__sub">
            We provide strategic financial and advisory services to our clients from multiple locations.
          </p>
          <Link to="/about/our-offices" className="cities__all">View all 14 offices</Link>
        </div>

        <div className={SHOW_GLOBAL_OFFICE ? "cities__grid" : "cities__grid cities__grid--centered"}>
          {shownCities.map((city, index) => (
            <div
              key={city.name}
              className="cities__card"
              ref={(el) => { cardsRef.current[index] = el; }}
            >
              <div
                className="cities__card-bg"
                style={{ backgroundImage: `url(${city.image})` }}
              />
              <div className="cities__card-overlay" />
              <div className="cities__card-content">
                <h3 className="cities__card-title">{city.name}</h3>
                <p className="cities__card-address">{city.address}</p>
                <Link to={`/city/${city.slug}`} className="cities__card-btn">
                  View Details
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
