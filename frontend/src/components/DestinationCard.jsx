import { MapPin, Calendar, ArrowRight } from 'lucide-react';

const DestinationCard = ({ destination, size = 'normal', onClick }) => {
  const isLarge = size === 'large';

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
      className={`group relative overflow-hidden rounded-2xl cursor-pointer ${
        isLarge ? 'aspect-[4/3] md:aspect-[16/9]' : 'aspect-[4/3]'
      }`}
      data-testid={`destination-card-${destination.id}`}
    >
      {/* Image */}
      <img
        src={destination.image_url}
        alt={destination.name}
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      
      {/* Content */}
      <div className="absolute inset-0 p-6 flex flex-col justify-end">
        {/* Vibe Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {destination.vibe?.slice(0, 2).map((vibe) => (
            <span
              key={vibe}
              className="px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-medium rounded-full"
            >
              {vibe}
            </span>
          ))}
        </div>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-white/80 text-sm mb-2">
          <MapPin className="w-4 h-4" strokeWidth={1.5} />
          <span>{destination.country}</span>
        </div>

        {/* Title */}
        <h3 className={`font-bold text-white tracking-tight ${
          isLarge ? 'text-3xl md:text-4xl' : 'text-2xl'
        }`}>
          {destination.name}
        </h3>

        {/* Best Time */}
        {isLarge && (
          <div className="flex items-center gap-2 mt-3 text-white/80 text-sm">
            <Calendar className="w-4 h-4" strokeWidth={1.5} />
            <span>Best time: {destination.best_time}</span>
          </div>
        )}

        {/* Hover Arrow */}
        <div className="absolute bottom-6 right-6 w-12 h-12 bg-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
          <ArrowRight className="w-5 h-5 text-[#0055FF]" strokeWidth={2} />
        </div>
      </div>
    </div>
  );
};

export default DestinationCard;
