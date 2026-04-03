import { useEffect, useState } from 'react';

const CAPTIONS = [
  { heading: 'Excellence Through Knowledge', sub: 'Shaping the leaders of tomorrow' },
  { heading: 'A Legacy of Academic Excellence', sub: 'Committed to quality education since inception' },
  { heading: 'Nurturing Talent & Character', sub: 'Where every student finds their potential' },
];

const BackgroundCarousel = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!images || images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images]);

  if (!images || images.length === 0) {
    return <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900" />;
  }

  return (
    /* Fills the entire parent section — sits behind everything */
    <div className="absolute inset-0 overflow-hidden">
      {images.map((image, index) => {
        const caption = CAPTIONS[index % CAPTIONS.length];
        return (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out bg-gray-900 ${
              index === currentIndex ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ zIndex: index === currentIndex ? 1 : 0 }}
          >
            {/* The image — always fully visible, scales to fit */}
            <img
              src={image}
              alt={`Slide ${index + 1}`}
              className="w-full h-full object-contain object-center"
              draggable={false}
            />

            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/40 to-black/65" />

            {/* Per-slide caption at the bottom */}
            <div className={`absolute bottom-16 left-0 right-0 z-10 text-center px-6 transition-all duration-700 ${
              index === currentIndex ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}>
              <p className="text-white text-xl sm:text-2xl font-bold drop-shadow-lg tracking-wide">
                {caption.heading}
              </p>
              <p className="text-white/80 text-sm sm:text-base mt-1 drop-shadow-md font-light">
                {caption.sub}
              </p>
            </div>
          </div>
        );
      })}

      {/* Slide indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/75'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BackgroundCarousel;
