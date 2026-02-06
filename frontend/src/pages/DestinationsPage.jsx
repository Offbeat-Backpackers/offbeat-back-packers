import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, MapPin, X } from 'lucide-react';
import { getDestinations, getHostels } from '../lib/api';
import DestinationCard from '../components/DestinationCard';
import HostelCard from '../components/HostelCard';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const DestinationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [destinations, setDestinations] = useState([]);
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedVibe, setSelectedVibe] = useState('all');
  const [selectedDestination, setSelectedDestination] = useState(null);

  const vibes = ['adventure', 'beach', 'cultural', 'nature', 'spiritual', 'party', 'peaceful'];
  const countries = [...new Set(destinations.map(d => d.country))];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const destRes = await getDestinations();
        setDestinations(destRes.data);
        
        // Check if specific destination is selected
        const destId = searchParams.get('id');
        if (destId) {
          const dest = destRes.data.find(d => d.id === destId);
          if (dest) {
            setSelectedDestination(dest);
            const hostelRes = await getHostels({ destination_id: destId });
            setHostels(hostelRes.data);
          }
        }
      } catch (error) {
        console.error('Error fetching destinations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchParams]);

  const handleDestinationClick = async (destination) => {
    setSelectedDestination(destination);
    setSearchParams({ id: destination.id });
    setLoading(true);
    try {
      const hostelRes = await getHostels({ destination_id: destination.id });
      setHostels(hostelRes.data);
    } catch (error) {
      console.error('Error fetching hostels:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearSelection = () => {
    setSelectedDestination(null);
    setHostels([]);
    setSearchParams({});
  };

  const filteredDestinations = destinations.filter(dest => {
    const matchesSearch = dest.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         dest.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCountry = selectedCountry === 'all' || dest.country === selectedCountry;
    const matchesVibe = selectedVibe === 'all' || dest.vibe?.includes(selectedVibe);
    return matchesSearch && matchesCountry && matchesVibe;
  });

  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <section className="bg-zinc-50 border-b border-zinc-100 py-16">
        <div className="container-main">
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
            {selectedDestination ? selectedDestination.name : 'Explore Destinations'}
          </h1>
          <p className="text-lg text-zinc-600 max-w-2xl">
            {selectedDestination 
              ? selectedDestination.description
              : 'Discover incredible places across India. From mountains to beaches, spiritual retreats to party hubs.'}
          </p>
          
          {selectedDestination && (
            <Button
              variant="outline"
              onClick={clearSelection}
              className="mt-4 gap-2"
              data-testid="back-to-destinations"
            >
              <X className="w-4 h-4" />
              Back to all destinations
            </Button>
          )}
        </div>
      </section>

      {/* Filters */}
      {!selectedDestination && (
        <section className="sticky top-20 z-40 bg-white border-b border-zinc-100 py-4">
          <div className="container-main">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                <Input
                  type="text"
                  placeholder="Search destinations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 bg-zinc-50 border-zinc-200 rounded-xl"
                  data-testid="search-destinations"
                />
              </div>
              
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger className="w-full md:w-48 h-12 border-zinc-200 rounded-xl" data-testid="country-filter">
                  <MapPin className="w-4 h-4 mr-2 text-zinc-400" />
                  <SelectValue placeholder="Country" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Countries</SelectItem>
                  {countries.map((country) => (
                    <SelectItem key={country} value={country}>{country}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedVibe} onValueChange={setSelectedVibe}>
                <SelectTrigger className="w-full md:w-48 h-12 border-zinc-200 rounded-xl" data-testid="vibe-filter">
                  <Filter className="w-4 h-4 mr-2 text-zinc-400" />
                  <SelectValue placeholder="Vibe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Vibes</SelectItem>
                  {vibes.map((vibe) => (
                    <SelectItem key={vibe} value={vibe} className="capitalize">{vibe}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </section>
      )}

      {/* Content */}
      <section className="section-padding">
        <div className="container-main">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="aspect-[4/3] bg-zinc-100 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : selectedDestination ? (
            /* Hostels for selected destination */
            <>
              {/* Destination Info */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                <div className="lg:col-span-2">
                  <img
                    src={selectedDestination.image_url}
                    alt={selectedDestination.name}
                    className="w-full aspect-video object-cover rounded-2xl"
                  />
                </div>
                <div className="bg-zinc-50 rounded-2xl p-6">
                  <h3 className="font-semibold text-zinc-900 mb-4">Quick Info</h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-zinc-500 mb-1">Best Time to Visit</p>
                      <p className="font-medium text-zinc-900">{selectedDestination.best_time}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-500 mb-1">Average Budget</p>
                      <p className="font-medium text-zinc-900">{selectedDestination.avg_budget}</p>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-500 mb-2">Vibes</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedDestination.vibe?.map((v) => (
                          <span key={v} className="px-3 py-1 bg-[#0055FF]/10 text-[#0055FF] text-sm font-medium rounded-full capitalize">
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-zinc-500 mb-2">Highlights</p>
                      <ul className="space-y-1">
                        {selectedDestination.highlights?.map((h) => (
                          <li key={h} className="text-sm text-zinc-700 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 bg-[#0055FF] rounded-full" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hostels */}
              <div>
                <h2 className="text-2xl font-bold text-zinc-900 mb-6">
                  Hostels in {selectedDestination.name}
                </h2>
                {hostels.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {hostels.map((hostel) => (
                      <HostelCard key={hostel.id} hostel={hostel} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-zinc-50 rounded-2xl">
                    <p className="text-zinc-600">No hostels available in this destination yet.</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Destination Grid */
            <>
              {filteredDestinations.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredDestinations.map((destination) => (
                    <div 
                      key={destination.id} 
                      onClick={() => handleDestinationClick(destination)}
                      className="cursor-pointer"
                    >
                      <DestinationCard destination={destination} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="text-zinc-600 mb-4">No destinations found matching your criteria.</p>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCountry('all');
                      setSelectedVibe('all');
                    }}
                  >
                    Clear filters
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default DestinationsPage;
