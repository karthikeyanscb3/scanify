
import React from 'react';
import { 
  Scan, 
  History, 
  ChevronLeft, 
  Info, 
  AlertCircle, 
  CheckCircle2, 
  Calendar,
  Package,
  ArrowRight
} from 'lucide-react';

export const COLORS = {
  primary: '#4F46E5',
  secondary: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  surface: '#FFFFFF',
  background: '#F9FAFB'
};

export const ICONS = {
  Scan: <Scan className="w-6 h-6" />,
  History: <History className="w-6 h-6" />,
  Back: <ChevronLeft className="w-6 h-6" />,
  Info: <Info className="w-5 h-5 text-indigo-500" />,
  Error: <AlertCircle className="w-8 h-8 text-red-500" />,
  Success: <CheckCircle2 className="w-8 h-8 text-green-500" />,
  Calendar: <Calendar className="w-4 h-4" />,
  Package: <Package className="w-5 h-5" />,
  ArrowRight: <ArrowRight className="w-4 h-4" />
};
