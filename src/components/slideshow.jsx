import { useState } from "react";
import "./slideshow.css";

const slides = [
    {
        image: "image-000.jpg",
        alt: "Business leaders discussing strategy",
        caption: "Discover the real challenge."
    },
    {
        image: "image-004.jpg",
        alt: "Team working on strategic planning",
        caption: "Design a practical strategy."
    },
    {
        image: "image-008.jpg",
        alt: "Team members working together",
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