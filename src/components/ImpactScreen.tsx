import React, { useState } from 'react';
import { ArrowLeft, MapPin, TrendingUp, Users, Award, ExternalLink, Play, BookOpen, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Screen } from '../App';

interface ImpactScreenProps {
  onNavigate: (screen: Screen) => void;
}

const successStories = [
  {
    id: 1,
    title: 'Rajasthan Water Revival',
    location: 'Jaipur District, Rajasthan',
    description: 'Community-led groundwater recharge increased water table by 40% in 2 years through traditional baoris and modern techniques.',
    image: 'https://images.unsplash.com/photo-1492962827063-e5ea0d8c01f5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHx3YXRlciUyMGNvbnNlcnZhdGlvbiUyMHN1Y2Nlc3MlMjBzdG9yeXxlbnwxfHx8fDE3NTgzNjA3NzR8MA&ixlib=rb-4.1.0&q=80&w=1080',
    impact: '+40%',
    metric: 'Water Table Rise',
    beneficiaries: '25,000',
    status: 'Ongoing'
  },
  {
    id: 2,
    title: 'Tamil Nadu Farmer Initiative',
    location: 'Coimbatore, Tamil Nadu',
    description: 'Smart irrigation and micro-recharge systems helped 500+ farmers reduce water usage by 30% while maintaining crop yields.',
    image: 'https://images.unsplash.com/photo-1596787474386-791461ec4bba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmRpYSUyMHdhdGVyJTIwY3Jpc2lzJTIwZHJvdWdodHxlbnwxfHx8fDE3NTgzNjA3Njh8MA&ixlib=rb-4.1.0&q=80&w=1080',
    impact: '-30%',
    metric: 'Water Usage',
    beneficiaries: '500+',
    status: 'Completed'
  },
  {
    id: 3,
    title: 'Karnataka Tech Solution',
    location: 'Bangalore Rural, Karnataka',
    description: 'IoT-based groundwater monitoring prevented over-extraction and helped optimize water distribution across 15 villages.',
    image: 'https://images.unsplash.com/photo-1738598665698-7fd7af4b5e0c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncm91bmR3YXRlciUyMG1vbml0b3JpbmclMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc1ODM2MDc3Mnww&ixlib=rb-4.1.0&q=80&w=1080',
    impact: '+15%',
    metric: 'Efficiency Gain',
    beneficiaries: '8,000',
    status: 'Scaling'
  }
];

const educationalResources = [
  {
    title: 'Understanding Groundwater Basics',
    type: 'Video Course',
    duration: '15 min',
    level: 'Beginner',
    description: 'Learn the fundamentals of groundwater systems and their importance to India\'s water security.'
  },
  {
    title: 'Rainwater Harvesting Guide',
    type: 'Interactive Guide',
    duration: '25 min',
    level: 'Intermediate',
    description: 'Step-by-step instructions for implementing rainwater harvesting in urban and rural settings.'
  },
  {
    title: 'Policy Framework for Water Management',
    type: 'Research Paper',
    duration: '45 min',
    level: 'Advanced',
    description: 'Comprehensive analysis of water policy frameworks and their implementation across Indian states.'
  },
  {
    title: 'Community Engagement Strategies',
    type: 'Case Studies',
    duration: '30 min',
    level: 'Intermediate',
    description: 'Real-world examples of successful community-driven water conservation initiatives.'
  }
];

const getStatusColor = (status: string) => {
  switch (status) {
    case 'Completed': return 'bg-green-100 text-green-700 border-green-200';
    case 'Ongoing': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Scaling': return 'bg-purple-100 text-purple-700 border-purple-200';
    default: return 'bg-gray-100 text-gray-700 border-gray-200';
  }
};

const getLevelColor = (level: string) => {
  switch (level) {
    case 'Beginner': return 'bg-green-100 text-green-700';
    case 'Intermediate': return 'bg-yellow-100 text-yellow-700';
    case 'Advanced': return 'bg-red-100 text-red-700';
    default: return 'bg-gray-100 text-gray-700';
  }
};

export function ImpactScreen({ onNavigate }: ImpactScreenProps) {
  const [selectedStory, setSelectedStory] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0077B6] to-[#2ECC71] text-white px-6 py-6">
        <div className="flex items-center mb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('home')}
            className="text-white hover:bg-white/20 mr-3 p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl">Impact & Awareness</h1>
            <p className="text-white/80 text-sm">Success stories & learning resources</p>
          </div>
        </div>
      </div>

      {/* Impact Overview */}
      <div className="px-6 py-4">
        <Card className="p-4 bg-gradient-to-r from-green-50 to-blue-50 border-l-4 border-[#2ECC71]">
          <div className="flex items-center space-x-3 mb-4">
            <Award className="w-6 h-6 text-[#2ECC71]" />
            <h3>Collective Impact</h3>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-xl text-[#0077B6]">33,500+</div>
              <div className="text-xs text-gray-600">People Benefited</div>
            </div>
            <div>
              <div className="text-xl text-[#2ECC71]">+28%</div>
              <div className="text-xs text-gray-600">Avg. Improvement</div>
            </div>
            <div>
              <div className="text-xl text-[#F1C40F]">15+</div>
              <div className="text-xs text-gray-600">Active Projects</div>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="px-6">
        <Tabs defaultValue="stories" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="stories">Success Stories</TabsTrigger>
            <TabsTrigger value="resources">Learn More</TabsTrigger>
          </TabsList>

          <TabsContent value="stories">
            <div className="space-y-4">
              {successStories.map((story) => (
                <Card key={story.id} className="overflow-hidden">
                  <div className="relative h-48">
                    <ImageWithFallback
                      src={story.image}
                      alt={story.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <Badge className={getStatusColor(story.status)}>
                        {story.status}
                      </Badge>
                      <h4 className="text-white mt-2">{story.title}</h4>
                      <div className="flex items-center text-white/80 text-sm mt-1">
                        <MapPin className="w-3 h-3 mr-1" />
                        {story.location}
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                      {story.description}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <div className="text-lg text-[#2ECC71]">{story.impact}</div>
                        <div className="text-xs text-gray-500">{story.metric}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3 text-center">
                        <div className="text-lg text-[#0077B6]">{story.beneficiaries}</div>
                        <div className="text-xs text-gray-500">Beneficiaries</div>
                      </div>
                    </div>
                    
                    <Button variant="outline" className="w-full">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Read Full Story
                    </Button>
                  </div>
                </Card>
              ))}
              
              <Button variant="outline" className="w-full">
                View More Success Stories
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="resources">
            <div className="space-y-4">
              <div className="text-center mb-6">
                <BookOpen className="w-12 h-12 text-[#0077B6] mx-auto mb-2" />
                <h3 className="mb-2">Educational Resources</h3>
                <p className="text-sm text-gray-600">
                  Learn about groundwater management and conservation
                </p>
              </div>

              {educationalResources.map((resource, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="text-sm">{resource.title}</h4>
                        {resource.type === 'Video Course' && (
                          <Play className="w-4 h-4 text-[#0077B6]" />
                        )}
                      </div>
                      <div className="flex items-center space-x-3 text-xs text-gray-500 mb-2">
                        <span>{resource.type}</span>
                        <span>•</span>
                        <span>{resource.duration}</span>
                      </div>
                      <Badge size="sm" className={getLevelColor(resource.level)}>
                        {resource.level}
                      </Badge>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3 leading-relaxed">
                    {resource.description}
                  </p>
                  
                  <Button 
                    size="sm" 
                    className="w-full bg-[#0077B6]"
                  >
                    {resource.type === 'Video Course' ? 'Watch Now' : 'Read More'}
                  </Button>
                </Card>
              ))}
              
              <Card className="p-4 bg-gradient-to-r from-blue-50 to-green-50">
                <div className="text-center">
                  <Users className="w-8 h-8 text-[#0077B6] mx-auto mb-2" />
                  <h4 className="mb-2">Community Forum</h4>
                  <p className="text-sm text-gray-600 mb-4">
                    Connect with researchers, policymakers, and water conservation experts
                  </p>
                  <Button variant="outline" className="w-full">
                    Join Community
                  </Button>
                </div>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}