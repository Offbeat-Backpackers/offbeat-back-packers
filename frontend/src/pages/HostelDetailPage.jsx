import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Star, MapPin, Wifi, Coffee, Shield, Users, ChevronLeft, 
  Check, Clock, Calendar, Heart, Share2, Bed, Bath, Lock
} from 'lucide-react';
import { getHostel, getHostelReviews } from '../lib/api';
import BookingWidget from '../components/BookingWidget';
import { Button } from '../components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';

const HostelDetailPage = () => {
  const { id } = useParams();
  const [hostel, setHostel] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const hostelRes = await getHostel(id);
        setHostel(hostelRes.data);
        
        const reviewsRes = await getHostelReviews(id);
        setReviews(reviewsRes.data);
      } catch (error) {
        console.error('Error fetching hostel:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const amenityIcons = {
    'Free WiFi': Wifi,
    'WiFi': Wifi,
    'Kitchen': Coffee,
    'Lockers': Lock,
    'Hot Water': Bath,
    'Common Area': Users,
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20">
        <div className="container-main section-padding">
          <div className="animate-pulse">
            <div className="h-8 w-48 bg-zinc-200 rounded mb-4" />
            <div className="h-96 bg-zinc-200 rounded-2xl mb-8" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-6 bg-zinc-200 rounded w-3/4" />
                <div className="h-4 bg-zinc-200 rounded w-1/2" />
                <div className="h-32 bg-zinc-200 rounded" />
              </div>
              <div className="h-96 bg-zinc-200 rounded-2xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!hostel) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-zinc-900 mb-4">Hostel not found</h1>
          <Link to="/destinations">
            <Button>Back to Destinations</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20" data-testid="hostel-detail-page">
      {/* Breadcrumb */}
      <div className="bg-zinc-50 border-b border-zinc-100 py-4">
        <div className="container-main">
          <Link 
            to="/destinations" 
            className="inline-flex items-center gap-2 text-zinc-600 hover:text-[#0055FF] transition-colors"
            data-testid="back-link"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Destinations
          </Link>
        </div>
      </div>

      <div className="container-main section-padding">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-2">
              {hostel.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-zinc-600">
              <div className="flex items-center gap-1">
                <MapPin className="w-4 h-4" strokeWidth={1.5} />
                <span>{hostel.address}</span>
              </div>
              <div className="flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold text-amber-700">{hostel.rating}</span>
                <span className="text-amber-600">({hostel.review_count} reviews)</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" className="rounded-full">
              <Heart className="w-5 h-5" strokeWidth={1.5} />
            </Button>
            <Button variant="outline" size="icon" className="rounded-full">
              <Share2 className="w-5 h-5" strokeWidth={1.5} />
            </Button>
          </div>
        </div>

        {/* Image Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-12">
          <div className="lg:col-span-3">
            <img
              src={hostel.images?.[selectedImage] || hostel.images?.[0]}
              alt={hostel.name}
              className="w-full aspect-video object-cover rounded-2xl"
            />
          </div>
          <div className="flex lg:flex-col gap-4 overflow-x-auto lg:overflow-visible">
            {hostel.images?.slice(0, 3).map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`flex-shrink-0 w-24 lg:w-full aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                  selectedImage === index ? 'border-[#0055FF]' : 'border-transparent'
                }`}
              >
                <img src={image} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Vibe Tags */}
            <div className="flex flex-wrap gap-2 mb-8">
              {hostel.vibe_tags?.map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-2 bg-[#0055FF]/10 text-[#0055FF] font-medium rounded-full capitalize"
                >
                  {tag}
                </span>
              ))}
            </div>

            <Tabs defaultValue="about" className="w-full">
              <TabsList className="w-full justify-start border-b border-zinc-200 bg-transparent h-auto p-0 mb-8">
                <TabsTrigger 
                  value="about"
                  className="px-6 py-4 data-[state=active]:border-b-2 data-[state=active]:border-[#0055FF] data-[state=active]:text-[#0055FF] rounded-none bg-transparent"
                >
                  About
                </TabsTrigger>
                <TabsTrigger 
                  value="rooms"
                  className="px-6 py-4 data-[state=active]:border-b-2 data-[state=active]:border-[#0055FF] data-[state=active]:text-[#0055FF] rounded-none bg-transparent"
                >
                  Rooms
                </TabsTrigger>
                <TabsTrigger 
                  value="reviews"
                  className="px-6 py-4 data-[state=active]:border-b-2 data-[state=active]:border-[#0055FF] data-[state=active]:text-[#0055FF] rounded-none bg-transparent"
                >
                  Reviews
                </TabsTrigger>
              </TabsList>

              <TabsContent value="about" className="mt-0">
                {/* Description */}
                <div className="mb-10">
                  <h2 className="text-xl font-semibold text-zinc-900 mb-4">About This Place</h2>
                  <p className="text-zinc-600 leading-relaxed">{hostel.description}</p>
                </div>

                {/* Host */}
                <div className="bg-zinc-50 rounded-2xl p-6 mb-10 border-l-4 border-[#0055FF]">
                  <h2 className="text-xl font-semibold text-zinc-900 mb-4">Meet Your Host</h2>
                  <div className="flex items-start gap-4">
                    {hostel.host_image && (
                      <img
                        src={hostel.host_image}
                        alt={hostel.host_name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <h3 className="font-medium text-zinc-900">{hostel.host_name}</h3>
                      <p className="text-zinc-600 mt-1">{hostel.host_bio}</p>
                    </div>
                  </div>
                </div>

                {/* Amenities */}
                <div className="mb-10">
                  <h2 className="text-xl font-semibold text-zinc-900 mb-4">Amenities</h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {hostel.amenities?.map((amenity) => {
                      const Icon = amenityIcons[amenity] || Check;
                      return (
                        <div key={amenity} className="flex items-center gap-3 p-3 bg-zinc-50 rounded-xl">
                          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
                            <Icon className="w-5 h-5 text-[#0055FF]" strokeWidth={1.5} />
                          </div>
                          <span className="text-zinc-700">{amenity}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Safety */}
                <div>
                  <h2 className="text-xl font-semibold text-zinc-900 mb-4">Safety Features</h2>
                  <div className="grid grid-cols-2 gap-4">
                    {hostel.safety_features?.map((feature) => (
                      <div key={feature} className="flex items-center gap-3 text-zinc-700">
                        <Shield className="w-5 h-5 text-green-600" strokeWidth={1.5} />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="rooms" className="mt-0">
                <h2 className="text-xl font-semibold text-zinc-900 mb-6">Available Rooms</h2>
                <div className="space-y-4">
                  {hostel.rooms?.map((room) => (
                    <div 
                      key={room.id}
                      className="border border-zinc-200 rounded-2xl p-6 hover:border-[#0055FF] transition-colors"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <h3 className="font-semibold text-zinc-900 text-lg">{room.name}</h3>
                          <div className="flex items-center gap-4 mt-2 text-zinc-600">
                            <span className="flex items-center gap-1 capitalize">
                              <Bed className="w-4 h-4" strokeWidth={1.5} />
                              {room.type}
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4" strokeWidth={1.5} />
                              {room.beds} beds
                            </span>
                            <span className="text-green-600 font-medium">
                              {room.available_beds} available
                            </span>
                          </div>
                          {room.amenities?.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {room.amenities.map((amenity) => (
                                <span 
                                  key={amenity}
                                  className="px-2 py-1 bg-zinc-100 text-zinc-600 text-xs rounded-lg"
                                >
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-[#0055FF]">
                            ${room.price_per_night}
                            <span className="text-sm font-normal text-zinc-500">/night</span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-0">
                <h2 className="text-xl font-semibold text-zinc-900 mb-6">
                  Guest Reviews ({reviews.length})
                </h2>
                {reviews.length > 0 ? (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b border-zinc-100 pb-6">
                        <div className="flex items-center gap-3 mb-3">
                          {review.user_avatar ? (
                            <img
                              src={review.user_avatar}
                              alt={review.user_name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-[#0055FF] rounded-full flex items-center justify-center">
                              <span className="text-white font-medium">
                                {review.user_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-zinc-900">{review.user_name}</p>
                            <div className="flex items-center gap-1">
                              {[...Array(review.rating)].map((_, i) => (
                                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                              ))}
                            </div>
                          </div>
                        </div>
                        <p className="text-zinc-600">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-zinc-50 rounded-2xl">
                    <p className="text-zinc-600">No reviews yet. Be the first to review!</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Booking Widget */}
          <div className="lg:col-span-1">
            <BookingWidget hostel={hostel} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HostelDetailPage;
