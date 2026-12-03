import { useState } from "react";
import "./slideshow.css";

const slides = [
    {
        image: "hero-discover.png",
        alt: "A bridge leading toward a city at sunrise",
        caption: "Discover the real challenge."
    },
    {
        image: "hero-design.png",
        alt: "Hands carefully developing an architectural model",
        caption: "Design a practical strategy."
    },
    {
        image: "implementation.png",
        alt: "Consultant and supervisor improving a warehouse workflow",
        caption: "Deliver meaningful progress."
    }
];

// Part 10: custom slideshow, built without a slideshow library.
function Slideshow() {
    const [index, setIndex] = useState(0);
    const slide = slides[index];

    function changeSlide(direction) {
        setIndex((current) =>
            (current + direction + slides.length) % slides.length
        );
    }

    return (
        <section
            className="strategy-slideshow"
            aria-label="Our approach slideshow"
            aria-roledescription="carousel"
        >
            <div aria-live="polite" aria-atomic="true">
                <img
                    src={`${process.env.PUBLIC_URL}/images/${slide.image}`}
                    alt={slide.alt}
                />
                <p className="slide-caption">{slide.caption}</p>
            </div>

            <div className="slide-controls">
                <button
                    type="button"
                    aria-label="Previous slide"
                    onClick={() => changeSlide(-1)}
                >
                    ← Previous
                </button>

                <span>{index + 1} / {slides.length}</span>

                <button
                    type="button"
                    aria-label="Next slide"
                    onClick={() => changeSlide(1)}
                >
                    Next →
                </button>
            </div>
        </section>
    );
}

export default Slideshow;