import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share2, Clock, MapPin, ArrowRight } from 'lucide-react';
import { getStories } from '../lib/api';
import { Button } from '../components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';

const StoriesPage = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStory, setSelectedStory] = useState(null);

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const response = await getStories();
        setStories(response.data);
      } catch (error) {
        console.error('Error fetching stories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStories();
  }, []);

  return (
    <div className="min-h-screen pt-20" data-testid="stories-page">
      {/* Header */}
      <section className="bg-zinc-50 border-b border-zinc-100 py-16">
        <div className="container-main">
          <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
            Community Stories
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-zinc-900 tracking-tight mb-4">
            Stories Worth Sharing
          </h1>
          <p className="text-lg text-zinc-600 max-w-2xl">
            Real stories from real travelers. Get inspired by journeys that changed lives, 
            friendships that crossed borders, and adventures worth remembering.
          </p>
        </div>
      </section>

      {/* Featured Story */}
      {stories.length > 0 && (
        <section className="section-padding border-b border-zinc-100">
          <div className="container-main">
            <div 
              className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center cursor-pointer group"
              onClick={() => setSelectedStory(stories[0])}
            >
              <div className="relative aspect-[4/3] lg:aspect-square overflow-hidden rounded-2xl">
                <img
                  src={stories[0].image_url}
                  alt={stories[0].title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>
              <div>
                <span className="text-sm font-medium uppercase tracking-widest text-[#0055FF] mb-4 block">
                  Featured Story
                </span>
                <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight mb-4 group-hover:text-[#0055FF] transition-colors">
                  {stories[0].title}
                </h2>
                <p className="text-lg text-zinc-600 leading-relaxed mb-6 line-clamp-3">
                  {stories[0].content}
                </p>
                <div className="flex items-center gap-4 mb-8">
                  <img
                    src={stories[0].author_avatar}
                    alt={stories[0].author_name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-medium text-zinc-900">{stories[0].author_name}</p>
                    <div className="flex items-center gap-4 text-sm text-zinc-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {stories[0].destination}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {stories[0].read_time} read
                      </span>
                    </div>
                  </div>
                </div>
                <Button className="bg-[#0055FF] hover:bg-[#0044CC] text-white rounded-full px-8 h-12">
                  Read Full Story
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Stories Grid */}
      <section className="section-padding">
        <div className="container-main">
          <h2 className="text-2xl font-bold text-zinc-900 mb-8">More Stories</h2>
          
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[4/3] bg-zinc-200 rounded-2xl mb-4" />
                  <div className="h-6 bg-zinc-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-zinc-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {stories.slice(1).map((story) => (
                <article
                  key={story.id}
                  className="group cursor-pointer"
                  onClick={() => setSelectedStory(story)}
                  data-testid={`story-card-${story.id}`}
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl mb-4">
                    <img
                      src={story.image_url}
                      alt={story.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>

                  {/* Content */}
                  <div className="flex items-center gap-2 text-sm text-zinc-500 mb-2">
                    <MapPin className="w-4 h-4" strokeWidth={1.5} />
                    <span>{story.destination}</span>
                    <span>•</span>
                    <Clock className="w-4 h-4" strokeWidth={1.5} />
                    <span>{story.read_time} read</span>
                  </div>

                  <h3 className="text-xl font-semibold text-zinc-900 mb-3 group-hover:text-[#0055FF] transition-colors">
                    {story.title}
                  </h3>

                  <p className="text-zinc-600 line-clamp-2 mb-4">
                    {story.content}
                  </p>

                  {/* Author & Engagement */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={story.author_avatar}
                        alt={story.author_name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="text-sm font-medium text-zinc-700">{story.author_name}</span>
                    </div>
                    <div className="flex items-center gap-3 text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Heart className="w-4 h-4" strokeWidth={1.5} />
                        <span className="text-sm">{story.likes}</span>
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Share Your Story CTA */}
      <section className="bg-[#0055FF] section-padding">
        <div className="container-main text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-4">
            Have a Story to Share?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-lg mx-auto">
            We'd love to feature your travel story. Share your adventures with our community.
          </p>
          <Button className="h-14 px-8 bg-white text-[#0055FF] hover:bg-zinc-100 rounded-full text-lg font-medium">
            Submit Your Story
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </div>
      </section>

      {/* Story Detail Modal */}
      <Dialog open={!!selectedStory} onOpenChange={() => setSelectedStory(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedStory && (
            <>
              <img
                src={selectedStory.image_url}
                alt={selectedStory.title}
                className="w-full aspect-video object-cover rounded-xl -mt-2"
              />
              <DialogHeader>
                <DialogTitle className="text-2xl md:text-3xl font-bold text-zinc-900 tracking-tight">
                  {selectedStory.title}
                </DialogTitle>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Author Info */}
                <div className="flex items-center justify-between pb-6 border-b border-zinc-100">
                  <div className="flex items-center gap-4">
                    <img
                      src={selectedStory.author_avatar}
                      alt={selectedStory.author_name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-zinc-900">{selectedStory.author_name}</p>
                      <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {selectedStory.destination}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {selectedStory.read_time} read
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" className="rounded-full">
                      <Heart className="w-5 h-5" strokeWidth={1.5} />
                    </Button>
                    <Button variant="outline" size="icon" className="rounded-full">
                      <Share2 className="w-5 h-5" strokeWidth={1.5} />
                    </Button>
                  </div>
                </div>

                {/* Content */}
                <div className="prose prose-zinc max-w-none">
                  <p className="text-lg text-zinc-600 leading-relaxed whitespace-pre-line">
                    {selectedStory.content}
                  </p>
                </div>

                {/* Engagement */}
                <div className="flex items-center gap-4 pt-6 border-t border-zinc-100">
                  <Button variant="outline" className="rounded-full gap-2">
                    <Heart className="w-5 h-5" strokeWidth={1.5} />
                    {selectedStory.likes} likes
                  </Button>
                  <Button variant="outline" className="rounded-full gap-2">
                    <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
                    Comment
                  </Button>
                  <Button variant="outline" className="rounded-full gap-2">
                    <Share2 className="w-5 h-5" strokeWidth={1.5} />
                    Share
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

export default StoriesPage;
