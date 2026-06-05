import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

describe('ConfirmDialog', () => {
  const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    title: 'Confirm Action',
    description: 'Are you sure you want to proceed?',
    onConfirm: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    return render(<ConfirmDialog {...defaultProps} {...props} />);
  };

  it('renders dialog with title and description', () => {
    renderComponent();

    expect(screen.getByText('Confirm Action')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to proceed?')).toBeInTheDocument();
  });

  it('renders with custom confirm and cancel text', () => {
    renderComponent({
      confirmText: 'Delete',
      cancelText: 'Keep',
    });

    expect(screen.getByText('Delete')).toBeInTheDocument();
    expect(screen.getByText('Keep')).toBeInTheDocument();
  });

  it('renders with icon', () => {
    const TestIcon = () => <span data-testid="test-icon">Icon</span>;
    renderComponent({
      icon: <TestIcon />,
    });

    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('renders with children content', () => {
    renderComponent({
      children: <div data-testid="custom-content">Custom content</div>,
    });

    expect(screen.getByTestId('custom-content')).toBeInTheDocument();
  });

  it('renders with custom footer', () => {
    renderComponent({
      footer: <div data-testid="custom-footer">Custom footer</div>,
    });

    expect(screen.getByTestId('custom-footer')).toBeInTheDocument();
    expect(screen.queryByText('Confirm')).not.toBeInTheDocument();
    expect(screen.queryByText('Cancel')).not.toBeInTheDocument();
  });

  it('calls onConfirm when confirm button is clicked', () => {
    const mockOnConfirm = vi.fn();
    renderComponent({
      onConfirm: mockOnConfirm,
    });

    const confirmButton = screen.getByText('Confirm');
    fireEvent.click(confirmButton);

    expect(mockOnConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onCancel when cancel button is clicked', () => {
    const mockOnCancel = vi.fn();
    renderComponent({
      onCancel: mockOnCancel,
    });

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalledTimes(1);
  });

  it('calls onOpenChange with false when cancel button is clicked (no onCancel)', () => {
    const mockOnOpenChange = vi.fn();
    renderComponent({
      onOpenChange: mockOnOpenChange,
    });

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnOpenChange).toHaveBeenCalledWith(false);
  });

  it('disables buttons when loading', () => {
    renderComponent({
      isLoading: true,
    });

    const confirmButton = screen.getByText('Processing...');
    const cancelButton = screen.getByText('Cancel');

    expect(confirmButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();
  });

  it('shows loading text when loading', () => {
    renderComponent({
      isLoading: true,
    });

    expect(screen.getByText('Processing...')).toBeInTheDocument();
    expect(screen.queryByText('Confirm')).not.toBeInTheDocument();
  });

  it('applies destructive styling when isDestructive is true', () => {
    renderComponent({
      isDestructive: true,
    });

    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveClass('bg-red-600', 'hover:bg-red-700', 'text-white');
  });

  it('applies custom variant when provided', () => {
    renderComponent({
      confirmVariant: 'outline',
    });

    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveAttribute('data-variant', 'outline');
    expect(confirmButton).toHaveClass('border', 'bg-background', 'hover:bg-muted', 'hover:text-foreground');
  });

  it('applies destructive variant when both isDestructive and confirmVariant are provided', () => {
    renderComponent({
      isDestructive: true,
      confirmVariant: 'outline',
    });

    const confirmButton = screen.getByText('Confirm');
    expect(confirmButton).toHaveAttribute('data-variant', 'outline');
    expect(confirmButton).toHaveClass('bg-red-600', 'hover:bg-red-700', 'text-white');
  });

  it('does not render when open is false', () => {
    renderComponent({
      open: false,
    });

    expect(screen.queryByText('Confirm Action')).not.toBeInTheDocument();
    expect(screen.queryByText('Are you sure you want to proceed?')).not.toBeInTheDocument();
  });

  it('renders without description', () => {
    renderComponent({
      description: undefined,
    });

    expect(screen.getByText('Confirm Action')).toBeInTheDocument();
    expect(screen.queryByText('Are you sure you want to proceed?')).not.toBeInTheDocument();
  });

  it('renders with ReactNode title', () => {
    const TitleNode = () => <span>Custom Title Component</span>;
    renderComponent({
      title: <TitleNode />,
    });

    expect(screen.getByText('Custom Title Component')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Custom Title Component' })).toBeInTheDocument();
  });

  it('renders with ReactNode description', () => {
    const DescriptionNode = () => <p>Custom Description Component</p>;
    renderComponent({
      description: <DescriptionNode />,
    });

    expect(screen.getByText('Custom Description Component')).toBeInTheDocument();
  });

  it('handles keyboard events', async () => {
    renderComponent();

    // Test Escape key
    fireEvent.keyDown(document, { key: 'Escape' });

    // Should call onOpenChange when Escape is pressed
    await waitFor(() => {
      expect(defaultProps.onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  it('prevents confirm action when disabled', () => {
    const mockOnConfirm = vi.fn();
    renderComponent({
      onConfirm: mockOnConfirm,
      isLoading: true,
    });

    const confirmButton = screen.getByText('Processing...');
    fireEvent.click(confirmButton);

    expect(mockOnConfirm).not.toHaveBeenCalled();
  });

  it('prevents cancel action when disabled', () => {
    const mockOnCancel = vi.fn();
    renderComponent({
      onCancel: mockOnCancel,
      isLoading: true,
    });

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnCancel).not.toHaveBeenCalled();
  });

  it('renders with all props', () => {
    const TestIcon = () => <span data-testid="test-icon">Icon</span>;
    renderComponent({
      title: 'Delete Item',
      description: 'This action cannot be undone',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      confirmVariant: 'destructive',
      isLoading: false,
      onConfirm: vi.fn(),
      onCancel: vi.fn(),
      icon: <TestIcon />,
      children: <div data-testid="custom-content">Warning message</div>,
      isDestructive: false,
    });

    expect(screen.getByText('Delete Item')).toBeInTheDocument();
    expect(screen.getByText('This action cannot be undone')).toBeInTheDocument();
    expect(screen.getByText('Delete')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
    expect(screen.getByTestId('custom-content')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    renderComponent();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('role', 'dialog');
    
    const title = screen.getByRole('heading', { level: 2 });
    expect(title).toHaveTextContent('Confirm Action');
  });

  it('handles rapid clicking', () => {
    const mockOnConfirm = vi.fn();
    renderComponent({
      onConfirm: mockOnConfirm,
    });

    const confirmButton = screen.getByText('Confirm');
    
    // Click multiple times rapidly
    fireEvent.click(confirmButton);
    fireEvent.click(confirmButton);
    fireEvent.click(confirmButton);

    expect(mockOnConfirm).toHaveBeenCalledTimes(3);
  });

  it('maintains focus management', () => {
    renderComponent();

    const confirmButton = screen.getByText('Confirm');
    const cancelButton = screen.getByText('Cancel');

    cancelButton.focus();

    expect(document.activeElement).toBe(cancelButton);
    expect(confirmButton).toBeEnabled();
  });
});
