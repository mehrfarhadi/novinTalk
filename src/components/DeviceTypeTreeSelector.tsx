"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  ChevronDown, 
  ChevronRight, 
  Search,
  Monitor,
  Folder,
  FolderOpen,
  X,
  Filter
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeviceType {
  id: number;
  name: string;
  description: string | null;
  parentId: number | null;
  children?: DeviceType[];
  _count: {
    devices: number;
    children: number;
    totalDevices?: number;
  };
  image?: string; // Added image property
}

interface DeviceTypeTreeSelectorProps {
  selectedTypeId?: string;
  onTypeSelect: (typeId: string) => void;
  className?: string;
  showSearch?: boolean;
}

interface TreeNodeProps {
  deviceType: DeviceType;
  level: number;
  selectedId?: string;
  onSelect: (typeId: string) => void;
  searchTerm: string;
  expanded: Set<number>;
  onToggleExpand: (id: number) => void;
}

const getImageUrl = (url?: string) => {
  if (!url) return undefined;
  if (url.startsWith('http')) return url;
  return process.env.NEXT_PUBLIC_STRAPI_API_URL
    ? process.env.NEXT_PUBLIC_STRAPI_API_URL + url
    : url;
};

const TreeNode: React.FC<TreeNodeProps> = ({
  deviceType,
  level,
  selectedId,
  onSelect,
  searchTerm,
  expanded,
  onToggleExpand
}) => {
  const hasChildren = deviceType.children && deviceType.children.length > 0;
  const isExpanded = expanded.has(deviceType.id);
  const isSelected = selectedId === deviceType.id.toString();
  
  // Check if this node or any of its children match the search
  const matchesSearch = (node: DeviceType, term: string): boolean => {
    if (!term) return true;
    
    const normalizedTerm = term.toLowerCase();
    const nameMatch = node.name.toLowerCase().includes(normalizedTerm);
    const descMatch = node.description?.toLowerCase().includes(normalizedTerm) || false;
    
    if (nameMatch || descMatch) return true;
    
    if (node.children) {
      return node.children.some(child => matchesSearch(child, term));
    }
    
    return false;
  };

  const shouldShow = matchesSearch(deviceType, searchTerm);
  
  if (!shouldShow) return null;

  const indentWidth = level * 20;
  const totalDevices = deviceType._count.totalDevices || deviceType._count.devices;

  return (
    <div className="w-full">
      <div 
        className={cn(
          "flex items-center gap-2 p-2 rounded-md cursor-pointer transition-all duration-200 hover:bg-muted/50",
          isSelected && "bg-primary/10 border border-primary/20",
          level === 0 && "font-medium"
        )}
        style={{ paddingRight: `${indentWidth + 8}px` }}
        onClick={() => onSelect(deviceType.id.toString())}
      >
        {/* Expand/Collapse Button */}
        {hasChildren ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0 hover:bg-transparent"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(deviceType.id);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </Button>
        ) : (
          <div className="w-5" />
        )}

        {/* Icon */}
        <div className="flex items-center justify-center w-5 h-5">
          {deviceType.image ? (
            <img
              src={getImageUrl(deviceType.image)}
              alt={deviceType.name}
              className="w-5 h-5 object-contain rounded"
            />
          ) : hasChildren ? (
            isExpanded ? (
              <FolderOpen className="h-3 w-3 text-muted-foreground" />
            ) : (
              <Folder className="h-3 w-3 text-muted-foreground" />
            )
          ) : (
            <Monitor className="h-3 w-3 text-muted-foreground" />
          )}
        </div>

        {/* Name */}
        <span className={cn(
          "flex-1 text-sm truncate",
          isSelected && "text-primary font-medium"
        )}>
          {deviceType.name}
        </span>

        {/* Device Count */}
        {totalDevices > 0 && (
          <Badge 
            variant={isSelected ? "default" : "secondary"} 
            className="text-xs px-1.5 py-0.5"
          >
            {totalDevices}
          </Badge>
        )}
      </div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="mt-1">
          {deviceType.children!.map((child) => (
            <TreeNode
              key={child.id}
              deviceType={child}
              level={level + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              searchTerm={searchTerm}
              expanded={expanded}
              onToggleExpand={onToggleExpand}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const DeviceTypeTreeSelector: React.FC<DeviceTypeTreeSelectorProps> = ({
  selectedTypeId,
  onTypeSelect,
  className,
  showSearch = true
}) => {
  const [deviceTypes, setDeviceTypes] = useState<DeviceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  // Fetch device types
  useEffect(() => {
    const fetchDeviceTypes = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/devices/types/public');
        if (response.ok) {
          const data = await response.json();
          setDeviceTypes(data);
          
          // Auto-expand root nodes
          const rootIds = data.map((type: DeviceType) => type.id);
          setExpanded(new Set(rootIds));
        }
      } catch (error) {
        console.error('Error fetching device types:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDeviceTypes();
  }, []);

  const handleToggleExpand = (id: number) => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpanded(newExpanded);
  };

  const handleClearSelection = () => {
    onTypeSelect('all');
  };

  const getSelectedTypeName = () => {
    if (!selectedTypeId || selectedTypeId === 'all') return null;
    
    const findType = (types: DeviceType[]): DeviceType | null => {
      for (const type of types) {
        if (type.id.toString() === selectedTypeId) return type;
        if (type.children) {
          const found = findType(type.children);
          if (found) return found;
        }
      }
      return null;
    };
    
    return findType(deviceTypes)?.name;
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-8 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-sm">دسته‌بندی</span>
          </div>
          {selectedTypeId && selectedTypeId !== 'all' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearSelection}
              className="h-6 px-2 text-xs"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>

        {/* Selected Type Display */}
        {selectedTypeId && selectedTypeId !== 'all' && (
          <div className="mb-3 p-2 bg-primary/5 border border-primary/20 rounded-md">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-primary">
                {getSelectedTypeName()}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearSelection}
                className="h-5 w-5 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        )}

        {/* Search */}
        {showSearch && (
          <div className="relative mb-3">
            <Search className="absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="جستجو در دسته‌ها..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-9 h-8 text-sm"
            />
          </div>
        )}

        {/* All Option */}
        <div 
          className={cn(
            "flex items-center gap-2 p-2 rounded-md cursor-pointer transition-all duration-200 hover:bg-muted/50 mb-2",
            (!selectedTypeId || selectedTypeId === 'all') && "bg-primary/10 border border-primary/20"
          )}
          onClick={() => onTypeSelect('all')}
        >
          <div className="w-5" />
          <div className="flex items-center justify-center w-5 h-5">
            <Filter className="h-3 w-3 text-muted-foreground" />
          </div>
          <span className={cn(
            "flex-1 text-sm",
            (!selectedTypeId || selectedTypeId === 'all') && "text-primary font-medium"
          )}>
            همه دسته‌ها
          </span>
        </div>

        {/* Tree */}
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {deviceTypes.map((rootType) => (
            <TreeNode
              key={rootType.id}
              deviceType={rootType}
              level={0}
              selectedId={selectedTypeId}
              onSelect={onTypeSelect}
              searchTerm={searchTerm}
              expanded={expanded}
              onToggleExpand={handleToggleExpand}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}; 