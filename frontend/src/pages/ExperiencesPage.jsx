import { useState, useEffect } from 'react';
import { Clock, Users, MapPin, Star, ArrowRight, Filter } from 'lucide-react';
import { getExperiences, getDestinations } from '../lib/api';
import { Button } from '../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

const ExperiencesPage = () => {
  const [experiences, setExperiences] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDestination, setSelectedDestination] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState(null);

  const categories = ['adventure', 'cultural', 'food', 'nature', 'wellness'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [expRes, destRes] = await Promise.all([
          getExperiences(),
          getDestinations()
        ]);
        setExperiences(expRes.data);
        setDestinations(destRes.data);
      } catch (error) {
        console.error('Error fetching experiences:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredExperiences = experiences.filter(exp => {
    const matchesCategory = selectedCategory === 'all' || exp.category === selectedCategory;
    const matchesDestination = selectedDestination === 'all' || exp.destination_id === selectedDestination;
    return matchesCategory && matchesDestination;
  });

  const getDestinationName = (destId) => {
    const dest = destinations.find(d => d.id === destId);
    return dest?.name || 'Unknown';
  };

  const difficultyColors = {
    easy: 'bg-green-100 text-green-700',
    moderate: 'bg-amber-100 text-amber-700',
    challenging: 'bg-red-100 text-red-700'
  };

  return (
    <div className="min-h-screen pt-20" data-testid="experiences-page">
      {/* Header */}
      <section className="bg-zinc-50 border-b border-zinc-100 py-16">
        <div className="container-main">
          <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
            Local Experiences
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
            Go Beyond Tourist Spots
          </h1>
          <p className="text-lg text-zinc-600 max-w-2xl">
            Discover authentic local experiences curated by our community. 
            From sunrise treks to cultural immersions, find your adventure.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="sticky top-20 z-40 bg-white border-b border-zinc-100 py-4">
        <div className="container-main">
          <div className="flex flex-col sm:flex-row gap-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full sm:w-48 h-12 border-zinc-200 rounded-xl" data-testid="category-filter">
                <Filter className="w-4 h-4 mr-2 text-zinc-400" />
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat} className="capitalize">{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedDestination} onValueChange={setSelectedDestination}>
              <SelectTrigger className="w-full sm:w-48 h-12 border-zinc-200 rounded-xl" data-testid="destination-filter">
                <MapPin className="w-4 h-4 mr-2 text-zinc-400" />
                <SelectValue placeholder="Destination" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Destinations</SelectItem>
                {destinations.map((dest) => (
                  <SelectItem key={dest.id} value={dest.id}>{dest.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      {/* Experiences Grid */}
      <section className="section-padding">
        <div className="container-main">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-[4/3] bg-zinc-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filteredExperiences.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredExperiences.map((experience) => (
                <div
                  key={experience.id}
                  className="group bg-white border border-zinc-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer"
                  onClick={() => setSelectedExperience(experience)}
                  data-testid={`experience-card-${experience.id}`}
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={experience.image_url}
                      alt={experience.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    
                    {/* Category Badge */}
                    <span className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-sm text-zinc-700 text-xs font-medium rounded-full capitalize">
                      {experience.category}
                    </span>
                    
                    {/* Difficulty Badge */}
                    <span className={`absolute top-4 right-4 px-3 py-1 text-xs font-medium rounded-full capitalize ${
                      difficultyColors[experience.difficulty] || difficultyColors.easy
                    }`}>
                      {experience.difficulty}
                    </span>
                    
                    {/* Price */}
                    <div className="absolute bottom-4 right-4 bg-[#0055FF] text-white px-3 py-1.5 rounded-full text-sm font-semibold">
                      {experience.price}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    {/* Location */}
                    <div className="flex items-center gap-1 text-zinc-500 text-sm mb-2">
                      <MapPin className="w-4 h-4" strokeWidth={1.5} />
                      <span>{getDestinationName(experience.destination_id)}</span>
                    </div>

                    {/* Title */}
                    <h3 className="font-semibold text-lg text-zinc-900 mb-3 group-hover:text-[#0055FF] transition-colors">
                      {experience.title}
                    </h3>

                    {/* Meta */}
                    <div className="flex items-center gap-4 text-zinc-500 text-sm">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" strokeWidth={1.5} />
                        {experience.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" strokeWidth={1.5} />
                        {experience.host_name}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-zinc-600 mb-4">No experiences found matching your criteria.</p>
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedDestination('all');
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Experience Detail Modal */}
      <Dialog open={!!selectedExperience} onOpenChange={() => setSelectedExperience(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedExperience && (
            <>
              <img
                src={selectedExperience.image_url}
                alt={selectedExperience.title}
                className="w-full aspect-video object-cover rounded-xl -mt-2"
              />
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold text-zinc-900">
                  {selectedExperience.title}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Meta Info */}
                <div className="flex flex-wrap gap-4">
                  <span className="flex items-center gap-2 text-zinc-600">
                    <MapPin className="w-5 h-5 text-[#0055FF]" />
                    {getDestinationName(selectedExperience.destination_id)}
                  </span>
                  <span className="flex items-center gap-2 text-zinc-600">
                    <Clock className="w-5 h-5 text-[#0055FF]" />
                    {selectedExperience.duration}
                  </span>
                  <span className={`px-3 py-1 text-sm font-medium rounded-full capitalize ${
                    difficultyColors[selectedExperience.difficulty]
                  }`}>
                    {selectedExperience.difficulty}
                  </span>
                </div>

                {/* Description */}
                <p className="text-zinc-600 leading-relaxed">{selectedExperience.description}</p>

                {/* Highlights */}
                {selectedExperience.highlights?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-zinc-900 mb-3">Highlights</h4>
                    <ul className="grid grid-cols-2 gap-2">
                      {selectedExperience.highlights.map((highlight, i) => (
                        <li key={i} className="flex items-center gap-2 text-zinc-600">
                          <Star className="w-4 h-4 text-amber-500" />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Included */}
                {selectedExperience.included?.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-zinc-900 mb-3">What's Included</h4>
                    <ul className="space-y-2">
                      {selectedExperience.included.map((item, i) => (
                        <li key={i} className="flex items-center gap-2 text-zinc-600">
                          <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                            <span className="text-green-600 text-xs">✓</span>
                          </div>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Safety Notes */}
                {selectedExperience.safety_notes && (
                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                    <h4 className="font-semibold text-amber-800 mb-2">Safety Notes</h4>
                    <p className="text-amber-700 text-sm">{selectedExperience.safety_notes}</p>
                  </div>
                )}

                {/* Price & CTA */}
                <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                  <div>
                    <p className="text-sm text-zinc-500">Price per person</p>
                    <p className="text-2xl font-bold text-[#0055FF]">{selectedExperience.price}</p>
                  </div>
                  <Button className="bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-full px-8 h-12">
                    Book Experience
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ExperiencesPage;
