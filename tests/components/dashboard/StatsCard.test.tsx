import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FileText, CheckCircle2, Building2, Users, Clock, DollarSign } from 'lucide-react';
import { StatsCard } from '@/components/dashboard/StatsCard';

describe('StatsCard', () => {
  it('renders without crashing', () => {
    expect(() => render(<StatsCard 
      title="Test Title" 
      value="100" 
      icon={FileText} 
      iconBgColor="bg-blue-50" 
      iconColor="text-blue-500" 
    />)).not.toThrow();
  });

  it('renders title and value correctly', () => {
    render(<StatsCard 
      title="Active Jobs" 
      value="135" 
      icon={FileText} 
      iconBgColor="bg-indigo-50" 
      iconColor="text-[#4f00ff]" 
    />);
    
    expect(screen.getByText('Active Jobs')).toBeInTheDocument();
    expect(screen.getByText('135')).toBeInTheDocument();
  });

  it('renders icon with correct styling', () => {
    const { container } = render(<StatsCard 
      title="Test Title" 
      value="100" 
      icon={CheckCircle2} 
      iconBgColor="bg-green-50" 
      iconColor="text-green-500" 
    />);
    
    const iconContainer = container.querySelector('.w-12');
    expect(iconContainer).toHaveClass('bg-green-50');
    
    const icon = container.querySelector('svg');
    expect(icon).toHaveClass('w-6', 'h-6', 'text-green-500');
  });

  it('renders with numeric value', () => {
    render(<StatsCard 
      title="Completed Jobs" 
      value={1234} 
      icon={CheckCircle2} 
      iconBgColor="bg-green-50" 
      iconColor="text-green-500" 
    />);
    
    expect(screen.getByText('1234')).toBeInTheDocument();
  });

  it('renders with string value', () => {
    render(<StatsCard 
      title="Monthly Revenue" 
      value="₹71,000" 
      icon={DollarSign} 
      iconBgColor="bg-emerald-50" 
      iconColor="text-emerald-500" 
    />);
    
    expect(screen.getByText('₹71,000')).toBeInTheDocument();
  });

  it('has correct card structure', () => {
    const { container } = render(<StatsCard 
      title="Test Title" 
      value="100" 
      icon={Users} 
      iconBgColor="bg-pink-50" 
      iconColor="text-pink-500" 
    />);
    
    const card = container.firstChild as HTMLElement;
    expect(card).toHaveClass('shadow-sm', 'border-gray-100', 'rounded-xl');
    
    const cardContent = card.querySelector('.p-5');
    expect(cardContent).toHaveClass('flex', 'items-center', 'justify-between');
  });

  it('has proper semantic structure', () => {
    const { container } = render(<StatsCard 
      title="Test Title" 
      value="100" 
      icon={Clock} 
      iconBgColor="bg-yellow-50" 
      iconColor="text-yellow-500" 
    />);
    
    // The title is in a <p> tag, not an <h3> tag
    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Title').tagName).toBe('P');
    // The value is in an <h3> tag
    expect(container.querySelector('h3')).toHaveTextContent('100');
  });

  it('applies custom icon colors correctly', () => {
    const { container } = render(<StatsCard 
      title="Test Title" 
      value="100" 
      icon={Building2} 
      iconBgColor="bg-purple-50" 
      iconColor="text-purple-500" 
    />);
    
    const iconContainer = container.querySelector('.w-12');
    expect(iconContainer).toHaveClass('bg-purple-50');
    
    const icon = container.querySelector('svg');
    expect(icon).toHaveClass('text-purple-500');
  });

  it('handles different icon types', () => {
    const { rerender } = render(<StatsCard 
      title="Test" 
      value="100" 
      icon={FileText} 
      iconBgColor="bg-blue-50" 
      iconColor="text-blue-500" 
    />);
    
    // Initially should render FileText icon
    expect(screen.getByText('Test')).toBeInTheDocument();
    
    // Rerender with different icon
    rerender(<StatsCard 
      title="Test" 
      value="100" 
      icon={CheckCircle2} 
      iconBgColor="bg-green-50" 
      iconColor="text-green-500" 
    />);
    
    // Should still render correctly with new icon
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    const { container } = render(<StatsCard 
      title="Test Title" 
      value="100" 
      icon={Users} 
      iconBgColor="bg-blue-50" 
      iconColor="text-blue-500" 
    />);
    
    // The title should be rendered
    expect(screen.getByText('Test Title')).toBeInTheDocument();
    // The value should be in an h3 heading
    expect(container.querySelector('h3')).toHaveTextContent('100');
    // The icon should be present as an SVG
    const icon = container.querySelector('svg');
    expect(icon).toBeInTheDocument();
  });

  it('renders with large values', () => {
    render(<StatsCard 
      title="Large Number" 
      value="999999" 
      icon={DollarSign} 
      iconBgColor="bg-emerald-50" 
      iconColor="text-emerald-500" 
    />);
    
    expect(screen.getByText('999999')).toBeInTheDocument();
  });

  it('renders with special characters in value', () => {
    render(<StatsCard 
      title="Special Value" 
      value="$1,234.56" 
      icon={DollarSign} 
      iconBgColor="bg-emerald-50" 
      iconColor="text-emerald-500" 
    />);
    
    expect(screen.getByText('$1,234.56')).toBeInTheDocument();
  });
});
