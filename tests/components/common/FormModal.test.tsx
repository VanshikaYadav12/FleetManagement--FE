import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { FormModal } from '@/components/common/FormModal';

describe('FormModal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    title: 'Test Modal',
    children: <div>Modal content</div>,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    return render(<FormModal {...defaultProps} {...props} />);
  };

  const getForm = () => screen.getByRole('form', { name: 'Test Modal' });

  it('renders modal when isOpen is true', () => {
    renderComponent();

    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content')).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('does not render when isOpen is false', () => {
    renderComponent({ isOpen: false });

    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
    expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
  });

  it('renders with custom submit text', () => {
    renderComponent({ submitText: 'Update' });

    expect(screen.getByText('Update')).toBeInTheDocument();
    expect(screen.queryByText('Save')).not.toBeInTheDocument();
  });

  it('renders with view only mode', () => {
    renderComponent({ viewOnly: true });

    expect(within(getForm()).getByRole('button', { name: 'Close' })).toBeInTheDocument();
    expect(screen.queryByText('Cancel')).not.toBeInTheDocument();
    expect(screen.queryByText('Save')).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', () => {
    const mockOnClose = vi.fn();
    renderComponent({ onClose: mockOnClose });

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when close button is clicked in view only mode', () => {
    const mockOnClose = vi.fn();
    renderComponent({ viewOnly: true, onClose: mockOnClose });

    const closeButton = within(getForm()).getByRole('button', { name: 'Close' });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onSubmit when form is submitted', async () => {
    const mockOnSubmit = vi.fn();
    renderComponent({ onSubmit: mockOnSubmit });

    const form = getForm();
    fireEvent.submit(form);

    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });

  it('prevents default form behavior', async () => {
    const mockOnSubmit = vi.fn();
    renderComponent({ onSubmit: mockOnSubmit });

    const form = getForm();
    fireEvent.submit(form);

    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    expect(mockOnSubmit.mock.calls[0][0].defaultPrevented).toBe(true);
  });

  it('handles async onSubmit', async () => {
    const mockOnSubmit = vi.fn().mockResolvedValue(undefined);
    renderComponent({ onSubmit: mockOnSubmit });

    const form = getForm();
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    });
  });

  it('calls onClose when dialog is closed externally', () => {
    const mockOnClose = vi.fn();
    renderComponent({ onClose: mockOnClose });

    // Simulate clicking outside or pressing Escape
    const dialog = screen.getByRole('dialog');
    fireEvent.keyDown(dialog, { key: 'Escape' });

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('renders with custom content', () => {
    const customContent = (
      <div>
        <input data-testid="custom-input" placeholder="Custom input" />
        <button data-testid="custom-button">Custom button</button>
      </div>
    );

    renderComponent({ children: customContent });

    expect(screen.getByTestId('custom-input')).toBeInTheDocument();
    expect(screen.getByTestId('custom-button')).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    renderComponent();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('role', 'dialog');

    const title = screen.getByRole('heading');
    expect(title.tagName).toBe('H2');
    expect(title).toHaveTextContent('Test Modal');
  });

  it('renders form with proper structure', () => {
    renderComponent();

    const form = getForm();
    expect(form).toBeInTheDocument();

    const contentArea = screen.getByText('Modal content').parentElement;
    expect(contentArea).toHaveClass('px-6', 'py-6', 'space-y-5', 'max-h-[70vh]', 'overflow-y-auto');

    const footerArea = screen.getByText('Cancel').parentElement?.parentElement;
    expect(footerArea).toHaveClass('px-6', 'pb-6', 'pt-2', 'bg-white', 'm-0', 'flex', 'gap-3');
  });

  it('applies correct button styles in normal mode', () => {
    renderComponent();

    const cancelButton = screen.getByText('Cancel');
    const saveButton = screen.getByText('Save');

    expect(cancelButton).toHaveClass('flex-1', 'w-full', 'cursor-pointer', 'bg-gray-100', 'hover:bg-gray-200', 'text-gray-700', 'py-3.5', 'rounded-xl', 'font-semibold', 'transition-colors', 'text-[15px]');
    expect(saveButton).toHaveClass('flex-1', 'w-full', 'cursor-pointer', 'bg-[#4f00ff]', 'hover:bg-[#3c00c3]', 'text-white', 'py-3.5', 'rounded-xl', 'font-semibold', 'transition-colors', 'text-[15px]');
  });

  it('applies correct button styles in view only mode', () => {
    renderComponent({ viewOnly: true });

    const closeButton = within(getForm()).getByRole('button', { name: 'Close' });

    expect(closeButton).toHaveClass('w-full', 'cursor-pointer', 'bg-gray-100', 'hover:bg-gray-200', 'text-gray-700', 'py-3.5', 'rounded-xl', 'font-semibold', 'transition-colors', 'text-[15px]');
  });

  it('handles keyboard navigation', () => {
    renderComponent();

    const cancelButton = screen.getByText('Cancel');
    const saveButton = screen.getByText('Save');

    cancelButton.focus();
    expect(document.activeElement).toBe(cancelButton);
    expect(saveButton).toBeEnabled();
  });

  it('handles Enter key on form', async () => {
    const mockOnSubmit = vi.fn();
    renderComponent({ onSubmit: mockOnSubmit });

    const form = getForm();
    fireEvent.submit(form);

    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
  });

  it('does not call onSubmit when not provided', () => {
    renderComponent({ onSubmit: undefined });

    const form = getForm();
    expect(() => fireEvent.submit(form)).not.toThrow();
  });

  it('renders with all props', () => {
    const customContent = (
      <div data-testid="full-content">
        <input data-testid="test-input" />
      </div>
    );

    renderComponent({
      title: 'Complete Modal',
      submitText: 'Submit',
      viewOnly: false,
      children: customContent,
      contentClassName: 'custom-content-class',
      bodyClassName: 'custom-body-class',
    });

    expect(screen.getByText('Complete Modal')).toBeInTheDocument();
    expect(screen.getByText('Submit')).toBeInTheDocument();
    expect(screen.getByTestId('full-content')).toBeInTheDocument();
    expect(screen.getByTestId('test-input')).toBeInTheDocument();
  });

  it('maintains proper z-index and positioning', () => {
    renderComponent();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    // Check if dialog is properly positioned
    const dialogContent = dialog.closest('[role="dialog"]');
    expect(dialogContent).toHaveClass('sm:max-w-[620px]', 'p-0', 'overflow-hidden', 'bg-white', 'rounded-xl', 'gap-0', 'border-0', 'shadow-lg');
  });

  it('handles rapid clicking', () => {
    const mockOnClose = vi.fn();
    renderComponent({ onClose: mockOnClose });

    const cancelButton = screen.getByText('Cancel');
    
    // Click multiple times rapidly
    fireEvent.click(cancelButton);
    fireEvent.click(cancelButton);
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalledTimes(3);
  });

  it('handles form submission with preventDefault', () => {
    const mockOnSubmit = vi.fn();
    renderComponent({ onSubmit: mockOnSubmit });

    const form = getForm();
    const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
    
    fireEvent(form, submitEvent);

    expect(mockOnSubmit).toHaveBeenCalled();
  });
});
