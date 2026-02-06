import { Link } from 'react-router-dom';
import { Star, MapPin, Users, Wifi, Coffee } from 'lucide-react';

const HostelCard = ({ hostel }) => {
  const lowestPrice = hostel.rooms?.reduce((min, room) => 
    room.price_per_night < min ? room.price_per_night : min
  , Infinity) || 0;

  const amenityIcons = {
    'Free WiFi': Wifi,
    'Kitchen': Coffee,
    'WiFi': Wifi,
  };

  return (
    <Link
      to={`/hostels/${hostel.id}`}
      className="group bg-white border border-zinc-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
      data-testid={`hostel-card-${hostel.id}`}
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={hostel.images?.[0] || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80'}
          alt={hostel.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        
        {/* Price Badge */}
        <div className="absolute top-4 right-4 bg-[#0055FF] text-white px-3 py-1.5 rounded-full text-sm font-semibold">
          From ${lowestPrice}/night
        </div>

        {/* Vibe Tags */}
        <div className="absolute bottom-4 left-4 flex gap-2">
          {hostel.vibe_tags?.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 bg-white/90 backdrop-blur-sm text-zinc-700 text-xs font-medium rounded-full capitalize"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Rating */}
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-amber-700">{hostel.rating}</span>
          </div>
          <span className="text-zinc-500 text-sm">({hostel.review_count} reviews)</span>
        </div>

        {/* Name */}
        <h3 className="font-semibold text-lg text-zinc-900 mb-2 group-hover:text-[#0055FF] transition-colors">
          {hostel.name}
        </h3>

        {/* Address */}
        <div className="flex items-start gap-1.5 text-zinc-500 text-sm mb-4">
          <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
          <span className="line-clamp-1">{hostel.address}</span>
        </div>

        {/* Amenities */}
        <div className="flex items-center gap-3 pt-4 border-t border-zinc-100">
          {hostel.amenities?.slice(0, 4).map((amenity) => {
            const Icon = amenityIcons[amenity] || Users;
            return (
              <div
                key={amenity}
                className="flex items-center gap-1.5 text-zinc-500 text-xs"
                title={amenity}
              >
                <Icon className="w-4 h-4" strokeWidth={1.5} />
              </div>
            );
          })}
          {hostel.amenities?.length > 4 && (
            <span className="text-zinc-400 text-xs">
              +{hostel.amenities.length - 4} more
            </span>
          )}
        </div>
      </div>
    </Link>
  );
};

export default HostelCard;
