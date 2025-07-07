"use client";

import React, { useState } from 'react';
import type { DeviceType } from '@/types/devices';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ChevronDown, 
  ChevronRight, 
  Edit, 
  Trash2, 
  Plus,
  Monitor,
  Folder,
  FolderOpen
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeviceTypeTreeProps {
  deviceTypes: DeviceType[];
  onEdit: (deviceType: DeviceType) => void;
  onDelete: (deviceType: DeviceType) => void;
  onAddChild: (parentId: number) => void;
}

interface TreeNodeProps {
  deviceType: DeviceType;
  level: number;
  onEdit: (deviceType: DeviceType) => void;
  onDelete: (deviceType: DeviceType) => void;
  onAddChild: (parentId: number) => void;
  children?: DeviceType[];
}

const TreeNode: React.FC<TreeNodeProps> = ({
  deviceType,
  level,
  onEdit,
  onDelete,
  onAddChild,
  children = []
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = children.length > 0;

  const indentWidth = level * 24;

  return (
    <div className="w-full">
      <Card className={cn(
        "mb-2 transition-all duration-200 hover:shadow-md",
        level === 0 ? "border-l-4 border-l-primary" : "border-l-2 border-l-muted"
      )}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3" style={{ paddingRight: `${indentWidth}px` }}>
              {/* Expand/Collapse Button */}
              {hasChildren ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </Button>
              ) : (
                <div className="w-6" />
              )}

              {/* Icon */}
              <div className="flex items-center justify-center w-8 h-8 rounded-md bg-muted">
                {deviceType.image ? (
                  <img 
                    src={deviceType.image} 
                    alt={deviceType.name}
                    className="w-5 h-5 object-contain"
                  />
                ) : hasChildren ? (
                  isExpanded ? (
                    <FolderOpen className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Folder className="h-4 w-4 text-muted-foreground" />
                  )
                ) : (
                  <Monitor className="h-4 w-4 text-muted-foreground" />
                )}
              </div>

              {/* Name and Info */}
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-sm">{deviceType.name}</h3>
                  {deviceType._count && (
                    <div className="flex gap-1">
                      {deviceType._count.devices > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {deviceType._count.devices} دستگاه
                        </Badge>
                      )}
                      {deviceType._count.children > 0 && (
                        <Badge variant="outline" className="text-xs">
                          {deviceType._count.children} زیرشاخه
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
                {deviceType.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                    {deviceType.description}
                  </p>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => onAddChild(deviceType.id)}
                title="افزودن زیرشاخه"
              >
                <Plus className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => onEdit(deviceType)}
                title="ویرایش"
              >
                <Edit className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                onClick={() => onDelete(deviceType)}
                title="حذف"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Children */}
      {hasChildren && isExpanded && (
        <div className="ml-4 border-r border-muted pr-4">
          {children.map((child) => (
            <TreeNode
              key={child.id}
              deviceType={child}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddChild={onAddChild}
              children={child.children || []}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const DeviceTypeTree: React.FC<DeviceTypeTreeProps> = ({
  deviceTypes,
  onEdit,
  onDelete,
  onAddChild
}) => {
  // Build tree structure
  const buildTree = (types: DeviceType[]): DeviceType[] => {
    const typeMap = new Map<number, DeviceType>();
    const rootTypes: DeviceType[] = [];

    // First pass: create map of all types
    types.forEach(type => {
      typeMap.set(type.id, { ...type, children: [] });
    });

    // Second pass: build tree structure
    types.forEach(type => {
      const typeWithChildren = typeMap.get(type.id)!;
      
      if (type.parentId) {
        const parent = typeMap.get(type.parentId);
        if (parent) {
          parent.children = parent.children || [];
          parent.children.push(typeWithChildren);
        } else {
          rootTypes.push(typeWithChildren);
        }
      } else {
        rootTypes.push(typeWithChildren);
      }
    });

    return rootTypes;
  };

  const treeData = buildTree(deviceTypes);

  if (treeData.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Monitor className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">هیچ نوع دستگاهی یافت نشد</h3>
          <p className="text-muted-foreground mb-4">
            برای شروع، نوع دستگاه جدیدی اضافه کنید
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {treeData.map((rootType) => (
        <TreeNode
          key={rootType.id}
          deviceType={rootType}
          level={0}
          onEdit={onEdit}
          onDelete={onDelete}
          onAddChild={onAddChild}
          children={rootType.children || []}
        />
      ))}
    </div>
  );
}; 