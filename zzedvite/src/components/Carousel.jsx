import React, { useEffect, useState } from "react";

const images = [
  "/images/image7.jpg",
  "/images/image8.jpg",
  "/images/image3.jpg",
];

function Carousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="carousel-container">
      <h1 className="block">Lazan'i Betsileo</h1>
      <div
        className="carousel-images"
        style={{
          transform: `translateX(-${index * 100}%)`,
        }}
      >
        {images.map((image, i) => (
          <img
            src={image}
            alt={`Slide ${i + 1}`}
            key={i}
            className="carousel-image"
          />
        ))}
      </div>
      <div className="carousel-dots">
        {images.map((_, i) => (
          <span
            key={i}
            className={`dot ${index === i ? "active" : ""}`}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}

export default Carousel;
