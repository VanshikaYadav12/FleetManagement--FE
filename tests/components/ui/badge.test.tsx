import { render, screen } from '@testing-library/react';
import { Badge } from '@/components/ui/badge';

describe('Badge', () => {
  it('renders badge with default props', () => {
    render(<Badge>Badge Content</Badge>);
    expect(screen.getByText('Badge Content')).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    render(<Badge className="custom-class">Badge</Badge>);
    expect(screen.getByText('Badge')).toHaveClass('custom-class');
  });

  it('renders different variants with correct data attributes', () => {
    const { rerender } = render(<Badge variant="default">Default</Badge>);
    expect(screen.getByText('Default')).toHaveAttribute('data-variant', 'default');

    rerender(<Badge variant="secondary">Secondary</Badge>);
    expect(screen.getByText('Secondary')).toHaveAttribute('data-variant', 'secondary');

    rerender(<Badge variant="destructive">Destructive</Badge>);
    expect(screen.getByText('Destructive')).toHaveAttribute('data-variant', 'destructive');

    rerender(<Badge variant="outline">Outline</Badge>);
    expect(screen.getByText('Outline')).toHaveAttribute('data-variant', 'outline');

    rerender(<Badge variant="ghost">Ghost</Badge>);
    expect(screen.getByText('Ghost')).toHaveAttribute('data-variant', 'ghost');

    rerender(<Badge variant="link">Link</Badge>);
    expect(screen.getByText('Link')).toHaveAttribute('data-variant', 'link');
  });

  it('renders as child when asChild is true', () => {
    render(
      <Badge asChild>
        <a href="/test">Link Badge</a>
      </Badge>
    );

    const link = screen.getByRole('link');
    expect(link).toBeInTheDocument();
    expect(link).toHaveTextContent('Link Badge');
    expect(link).toHaveAttribute('href', '/test');
  });

  it('has proper data attributes', () => {
    render(<Badge>Badge</Badge>);

    const badge = screen.getByText('Badge');
    expect(badge).toHaveAttribute('data-slot', 'badge');
    expect(badge).toHaveAttribute('data-variant', 'default');
  });

  it('renders without crashing', () => {
    expect(() => render(<Badge>Test</Badge>)).not.toThrow();
  });

  it('renders with icons', () => {
    render(
      <Badge>
        <svg data-testid="icon" />
        With Icon
      </Badge>
    );
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByText('With Icon')).toBeInTheDocument();
  });

  it('supports aria-invalid attribute', () => {
    render(<Badge aria-invalid="true">Invalid</Badge>);
    expect(screen.getByText('Invalid')).toHaveAttribute('aria-invalid', 'true');
  });
});
