import { motion } from 'framer-motion';

const PhotoGallery = ({ images }) => {
  if (!images || images.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No gallery images available
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {images.map((image, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-lg shadow-lg group"
        >
          <img
            src={image.imageUrl}
            alt={image.caption || `Gallery image ${index + 1}`}
            className="w-full h-64 object-cover transition-transform duration-300 group-hover:scale-110"
          />
          {image.caption && (
            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white p-3">
              <p className="text-sm">{image.caption}</p>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
};

export default PhotoGallery;
