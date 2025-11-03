"use client";

import { FilterState, AISuggestion } from '@/lib/types';
import { Camera, Bath, Wifi, Sparkles, WandSparkles, Flame } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { SidebarHeader, SidebarContent as Content, SidebarGroup, SidebarGroupLabel, SidebarGroupContent } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

type SidebarContentProps = {
  filters: FilterState;
  onFilterChange: (filter: keyof FilterState, value: boolean) => void;
  onSuggestSpots: () => void;
  aiSuggestions: AISuggestion[];
  isGenerating: boolean;
  isLocationEnabled: boolean;
  onSuggestionClick: (suggestionName: string) => void;
};

const FilterItem = ({ id, label, icon, checked, onCheckedChange }: { id: keyof FilterState, label: string, icon: React.ReactNode, checked: boolean, onCheckedChange: (checked: boolean) => void }) => (
  <div className="flex items-center justify-between">
    <Label htmlFor={id} className="flex items-center gap-3">
      {icon}
      <span className="font-medium">{label}</span>
    </Label>
    <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
  </div>
);

export default function SidebarContent({
  filters,
  onFilterChange,
  onSuggestSpots,
  aiSuggestions,
  isGenerating,
  isLocationEnabled,
  onSuggestionClick,
}: SidebarContentProps) {
  return (
    <>
      <SidebarHeader className='border-b'>
        <div className="flex items-center gap-2 p-2">
          <WandSparkles className="h-8 w-8 text-primary" />
          <h1 className="font-headline text-2xl font-bold">outtalk</h1>
        </div>
      </SidebarHeader>
      <Content>
        <SidebarGroup>
          <SidebarGroupLabel>Map Layers</SidebarGroupLabel>
          <SidebarGroupContent className="space-y-4">
             <FilterItem
              id="heatmap"
              label="Foot Traffic Heatmap"
              icon={<Flame className="h-5 w-5 text-destructive" />}
              checked={filters.heatmap}
              onCheckedChange={(value) => onFilterChange('heatmap', value)}
            />
            <FilterItem
              id="touristSpots"
              label="Tourist Spots"
              icon={<Camera className="h-5 w-5 text-primary" />}
              checked={filters.touristSpots}
              onCheckedChange={(value) => onFilterChange('touristSpots', value)}
            />
            <FilterItem
              id="toilets"
              label="Public Toilets"
              icon={<Bath className="h-5 w-5 text-accent" />}
              checked={filters.toilets}
              onCheckedChange={(value) => onFilterChange('toilets', value)}
            />
            <FilterItem
              id="wifi"
              label="GovWifi Hotspots"
              icon={<Wifi className="h-5 w-5 text-secondary-foreground" />}
              checked={filters.wifi}
              onCheckedChange={(value) => onFilterChange('wifi', value)}
            />
          </SidebarGroupContent>
        </SidebarGroup>
        <Separator />
        <SidebarGroup>
          <Card className="border-none shadow-none bg-transparent">
            <CardHeader className="p-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-5 w-5 text-primary" />
                AI Suggestions
              </CardTitle>
               <CardDescription className="text-xs">
                Find the best spots based on your location, weather, and crowd levels.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-2">
              <Button onClick={onSuggestSpots} disabled={isGenerating || !isLocationEnabled} className="w-full">
                {isGenerating ? "Thinking..." : "Suggest Nearby Spots"}
              </Button>
              <div className="mt-4 space-y-2">
                {isGenerating && (
                  <>
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </>
                )}
                {!isGenerating && aiSuggestions.length > 0 && (
                   <ul className="space-y-2">
                    {aiSuggestions.map((suggestion, index) => (
                      <li key={index} 
                          className="rounded-lg border bg-card p-3 text-sm text-card-foreground cursor-pointer hover:bg-accent/50"
                          onClick={() => onSuggestionClick(suggestion.name)}
                          >
                        <p className="font-bold">{suggestion.name}</p>
                        <p className="text-xs text-muted-foreground mt-1">{suggestion.reason}</p>
                      </li>
                    ))}
                  </ul>
                )}
                 {!isGenerating && aiSuggestions.length === 0 && !isLocationEnabled && (
                    <p className="text-xs text-muted-foreground text-center p-2">Enable location to get suggestions.</p>
                 )}
              </div>
            </CardContent>
          </Card>
        </SidebarGroup>
      </Content>
    </>
  );
}
