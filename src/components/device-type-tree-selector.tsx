"use client";

import { useState, useEffect } from "react";
import { ChevronDown, ChevronRight, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface DeviceType {
  id: number;
  name: string;
  description: string | null;
  parent?: DeviceType | null;
  children?: DeviceType[];
  _count: {
    devices: number;
    children: number;
  };
}

interface DeviceTypeTreeSelectorProps {
  selectedTypeId?: string;
  onTypeSelect: (value: string) => void;
}

export function DeviceTypeTreeSelector({ selectedTypeId, onTypeSelect }: DeviceTypeTreeSelectorProps) {
  const [deviceTypes, setDeviceTypes] = useState<DeviceType[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Set<number>>(new Set());

  useEffect(() => {
    fetchDeviceTypes();
  }, []);

  const fetchDeviceTypes = async () => {
    try {
      const response = await fetch('/api/device-types');
      if (response.ok) {
        const data = await response.json();
        setDeviceTypes(data);
      }
    } catch (error) {
      console.error('Error fetching device types:', error);
      // Fallback to mock data if API fails
      setDeviceTypes(mockDeviceTypes);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpanded = (nodeId: number) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const renderDeviceTypeNode = (deviceType: DeviceType, level: number = 0) => {
    const isSelected = selectedTypeId === deviceType.id.toString();
    const hasChildren = deviceType.children && deviceType.children.length > 0;
    const isExpanded = expandedNodes.has(deviceType.id);

    return (
      <div key={deviceType.id} className="space-y-1">
        <div
          className={cn(
            "flex items-center gap-2 p-2 rounded-lg transition-colors cursor-pointer hover:bg-muted",
            isSelected && "bg-primary/10 text-primary",
            level > 0 && "mr-4"
          )}
          style={{ paddingRight: `${level * 16 + 8}px` }}
        >
          {hasChildren ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0"
              onClick={() => toggleExpanded(deviceType.id)}
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
            </Button>
          ) : (
            <div className="w-6" />
          )}
          
          <div
            className="flex-1 flex items-center justify-between"
            onClick={() => onTypeSelect(deviceType.id.toString())}
          >
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="text-sm font-medium">{deviceType.name}</span>
            </div>
            
            <div className="flex items-center gap-2">
              {deviceType._count.devices > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {deviceType._count.devices}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-1">
            {deviceType.children!.map(child => 
              renderDeviceTypeNode(child, level + 1)
            )}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-sm">دسته‌بندی دستگاه</span>
          </div>
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-8 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <span className="font-medium text-sm">دسته‌بندی دستگاه</span>
          </div>
          {selectedTypeId && selectedTypeId !== 'all' && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onTypeSelect('all')}
              className="text-xs h-6"
            >
              همه
            </Button>
          )}
        </div>
        
        <div className="space-y-1 max-h-64 overflow-y-auto">
          <div
            className={cn(
              "flex items-center gap-2 p-2 rounded-lg transition-colors cursor-pointer hover:bg-muted",
              (!selectedTypeId || selectedTypeId === 'all') && "bg-primary/10 text-primary"
            )}
            onClick={() => onTypeSelect('all')}
          >
            <div className="w-6" />
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="text-sm font-medium">همه دسته‌ها</span>
            </div>
          </div>
          
          {deviceTypes.map(deviceType => 
            renderDeviceTypeNode(deviceType)
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Mock data for development
const mockDeviceTypes: DeviceType[] = [
  {
    id: 1,
    name: "دستگاه‌های لیزر CO2",
    description: "دستگاه‌های لیزر کربن دی‌اکسید",
    _count: { devices: 25, children: 2 },
    children: [
      {
        id: 2,
        name: "لیزر CO2 کوچک",
        description: "برای کارهای خانگی و کوچک",
        _count: { devices: 12, children: 0 }
      },
      {
        id: 3,
        name: "لیزر CO2 صنعتی",
        description: "برای کاربردهای صنعتی",
        _count: { devices: 13, children: 0 }
      }
    ]
  },
  {
    id: 4,
    name: "دستگاه‌های لیزر فایبر",
    description: "دستگاه‌های لیزر فایبر",
    _count: { devices: 18, children: 2 },
    children: [
      {
        id: 5,
        name: "لیزر فایبر برش",
        description: "برای برش فلزات",
        _count: { devices: 10, children: 0 }
      },
      {
        id: 6,
        name: "لیزر فایبر حکاکی",
        description: "برای حکاکی و نشانه‌گذاری",
        _count: { devices: 8, children: 0 }
      }
    ]
  },
  {
    id: 7,
    name: "دستگاه‌های لیزر دیود",
    description: "دستگاه‌های لیزر دیود",
    _count: { devices: 8, children: 0 }
  }
]; 