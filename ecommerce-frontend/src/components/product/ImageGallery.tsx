// src/components/product/ImageGallery.tsx
import React, { useState } from 'react';
import { getMediaUrl } from '../../utils/mediaUrl';
import type { ProductImage } from '../../types';

interface ImageGalleryProps {
  mainImage: string | null;
  extraImages: ProductImage[];
  productName: string;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ mainImage, extraImages, productName }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  
  const allImages = [
    mainImage,
    ...extraImages.map(img => img.imagen_url || img.imagen),
  ].filter(Boolean) as string[];

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = ''; // Fallback
    e.currentTarget.className = 'w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20';
  };

  return (
    <div className="space-y-4">
      {/* Imagen principal */}
      <div className="relative bg-gray-100 rounded-2xl overflow-hidden aspect-square">
        {allImages.length > 0 ? (
          <img
            src={getMediaUrl(allImages[selectedImage]) || ''}
            alt={productName}
            onError={handleImageError}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-linear-to-br from-primary/20 to-secondary/20">
            <span className="text-8xl">📦</span>
          </div>
        )}
      </div>

      {/* Miniaturas */}
      {allImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {allImages.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(index)}
              className={`shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                selectedImage === index
                  ? 'border-primary ring-2 ring-primary/30'
                  : 'border-gray-200 hover:border-primary/50'
              }`}
            >
              <img
                src={getMediaUrl(image) || ''}
                alt={`${productName} ${index + 1}`}
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default ImageGallery;