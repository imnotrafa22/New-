
import React from 'react';
import { ServiceType, ServiceDef } from '../types';

export const DEFAULT_SERVICES: ServiceDef[] = [
  { id: 'Netflix', name: 'Netflix', color: 'text-red-600', bgColor: 'bg-red-100', logo: 'N', defaultPrice: 4, defaultCost: 12, fullAccountPrice: 15, maxProfiles: 5 },
  { id: 'Spotify', name: 'Spotify', color: 'text-green-600', bgColor: 'bg-green-100', logo: 'S', defaultPrice: 3, defaultCost: 2, fullAccountPrice: 5, maxProfiles: 1 },
  { id: 'Disney+', name: 'Disney+', color: 'text-blue-600', bgColor: 'bg-blue-100', logo: 'D', defaultPrice: 3, defaultCost: 8, fullAccountPrice: 10, maxProfiles: 7 },
  { id: 'HBO Max', name: 'HBO Max', color: 'text-purple-600', bgColor: 'bg-purple-100', logo: 'H', defaultPrice: 3, defaultCost: 6, fullAccountPrice: 8, maxProfiles: 5 },
  { id: 'Prime Video', name: 'Prime Video', color: 'text-cyan-600', bgColor: 'bg-cyan-100', logo: 'P', defaultPrice: 3, defaultCost: 5, fullAccountPrice: 7, maxProfiles: 6 },
  { id: 'Youtube Premium', name: 'YouTube', color: 'text-red-500', bgColor: 'bg-red-50', logo: 'Y', defaultPrice: 2, defaultCost: 5, fullAccountPrice: 8, maxProfiles: 5 },
  { id: 'IPTV', name: 'IPTV', color: 'text-orange-600', bgColor: 'bg-orange-100', logo: 'I', defaultPrice: 8, defaultCost: 4, fullAccountPrice: 8, maxProfiles: 1 },
];

interface ServiceBadgeProps {
  service: ServiceType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  customDef?: ServiceDef; // Allow passing the definition directly
}

export const ServiceBadge: React.FC<ServiceBadgeProps> = ({ service, size = 'md', className = '', customDef }) => {
  // If customDef is provided, use it. Otherwise fallback to defaults for legacy/static support
  const def = customDef || DEFAULT_SERVICES.find(s => s.id === service) || {
    id: service,
    name: service,
    color: 'text-slate-600',
    bgColor: 'bg-slate-100',
    logo: service.charAt(0).toUpperCase(),
    defaultPrice: 0,
    maxProfiles: 1
  };
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  };

  return (
    <span className={`inline-flex items-center font-medium rounded-full ${def.bgColor} ${def.color} ${sizeClasses[size]} ${className}`}>
      {def.name}
    </span>
  );
};

export const getAllServices = () => DEFAULT_SERVICES;

export const getServiceDef = (id: string) => DEFAULT_SERVICES.find(s => s.id === id);
