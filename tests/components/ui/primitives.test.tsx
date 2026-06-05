import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

HTMLElement.prototype.scrollIntoView = vi.fn();

describe('UI primitive wrappers', () => {
  it('renders every card slot with merged props', () => {
    const { container } = render(
      <Card size="sm" className="custom-card">
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
          <CardAction>Action</CardAction>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
    );

    expect(container.querySelector('[data-slot="card"]')).toHaveAttribute('data-size', 'sm');
    expect(container.querySelector('[data-slot="card"]')).toHaveClass('custom-card');
    expect(container.querySelector('[data-slot="card-header"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="card-title"]')).toHaveTextContent('Title');
    expect(container.querySelector('[data-slot="card-description"]')).toHaveTextContent('Description');
    expect(container.querySelector('[data-slot="card-action"]')).toHaveTextContent('Action');
    expect(container.querySelector('[data-slot="card-content"]')).toHaveTextContent('Content');
    expect(container.querySelector('[data-slot="card-footer"]')).toHaveTextContent('Footer');
  });

  it('renders every table slot', () => {
    const { container } = render(
      <Table className="custom-table">
        <TableCaption>Inventory</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Vehicle</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow data-state="selected">
            <TableCell>MH12AB1234</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    );

    expect(container.querySelector('[data-slot="table-container"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="table"]')).toHaveClass('custom-table');
    expect(container.querySelector('[data-slot="table-header"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="table-body"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="table-footer"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="table-head"]')).toHaveTextContent('Vehicle');
    expect(container.querySelector('[data-slot="table-cell"]')).toHaveTextContent('MH12AB1234');
    expect(container.querySelector('[data-slot="table-caption"]')).toHaveTextContent('Inventory');
  });

  it('renders switch sizes and calls checked-change handler', () => {
    const onCheckedChange = vi.fn();
    const { container } = render(
      <Switch size="sm" checked={false} onCheckedChange={onCheckedChange} className="custom-switch" />
    );

    const switchElement = screen.getByRole('switch');
    expect(switchElement).toHaveAttribute('data-slot', 'switch');
    expect(switchElement).toHaveAttribute('data-size', 'sm');
    expect(switchElement).toHaveClass('custom-switch');
    expect(container.querySelector('[data-slot="switch-thumb"]')).toBeInTheDocument();

    fireEvent.click(switchElement);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('renders dialog slots with default and footer close buttons', () => {
    const { container } = render(
      <Dialog open>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>Dialog copy</DialogDescription>
          </DialogHeader>
          <DialogFooter showCloseButton>
            <button type="button">Save</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );

    expect(screen.getByRole('dialog')).toHaveAttribute('data-slot', 'dialog-content');
    expect(screen.getByText('Confirm Action')).toHaveAttribute('data-slot', 'dialog-title');
    expect(screen.getByText('Dialog copy')).toHaveAttribute('data-slot', 'dialog-description');
    expect(container.ownerDocument.querySelector('[data-slot="dialog-overlay"]')).toBeInTheDocument();
    expect(container.ownerDocument.querySelector('[data-slot="dialog-header"]')).toBeInTheDocument();
    expect(container.ownerDocument.querySelector('[data-slot="dialog-footer"]')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Close' }).length).toBeGreaterThan(0);
  });

  it('renders standalone dialog portal, overlay, close, and content without close icon', () => {
    const { container } = render(
      <Dialog open>
        <DialogPortal>
          <DialogOverlay className="custom-overlay" />
          <DialogContent showCloseButton={false}>
            <DialogTitle>No Icon</DialogTitle>
            <DialogClose>Close manually</DialogClose>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    );

    expect(container.ownerDocument.querySelector('.custom-overlay')).toHaveAttribute('data-slot', 'dialog-overlay');
    expect(screen.getByRole('dialog')).toHaveTextContent('No Icon');
    expect(screen.getByText('Close manually')).toHaveAttribute('data-slot', 'dialog-close');
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('renders dropdown menu slots when open', () => {
    const { container } = render(
      <DropdownMenu open>
        <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent>
            <DropdownMenuLabel inset>Actions</DropdownMenuLabel>
            <DropdownMenuGroup>
              <DropdownMenuItem inset>Open</DropdownMenuItem>
              <DropdownMenuCheckboxItem checked>Checked</DropdownMenuCheckboxItem>
              <DropdownMenuRadioGroup value="one">
                <DropdownMenuRadioItem value="one">One</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                Delete
                <DropdownMenuShortcut>⌘D</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSub open>
                <DropdownMenuSubTrigger inset>More</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>Nested</DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>
    );

    const doc = container.ownerDocument;
    expect(screen.getByText('Menu')).toHaveAttribute('data-slot', 'dropdown-menu-trigger');
    expect(doc.querySelector('[data-slot="dropdown-menu-content"]')).toBeInTheDocument();
    expect(doc.querySelector('[data-slot="dropdown-menu-label"]')).toHaveAttribute('data-inset', 'true');
    expect(doc.querySelector('[data-slot="dropdown-menu-group"]')).toBeInTheDocument();
    expect(doc.querySelector('[data-slot="dropdown-menu-item"]')).toHaveAttribute('data-inset', 'true');
    expect(doc.querySelector('[data-slot="dropdown-menu-checkbox-item"]')).toBeInTheDocument();
    expect(doc.querySelector('[data-slot="dropdown-menu-radio-group"]')).toBeInTheDocument();
    expect(doc.querySelector('[data-slot="dropdown-menu-radio-item"]')).toBeInTheDocument();
    expect(doc.querySelector('[data-slot="dropdown-menu-separator"]')).toBeInTheDocument();
    expect(doc.querySelector('[data-slot="dropdown-menu-shortcut"]')).toHaveTextContent('⌘D');
    expect(doc.querySelector('[data-slot="dropdown-menu-sub-trigger"]')).toHaveAttribute('data-inset', 'true');
    expect(doc.querySelector('[data-slot="dropdown-menu-sub-content"]')).toHaveTextContent('Nested');
  });

  it('renders select slots when open', () => {
    const { container } = render(
      <Select open value="oil">
        <SelectTrigger className="custom-select">
          <SelectValue placeholder="Choose service" />
        </SelectTrigger>
        <SelectContent position="item-aligned">
          <SelectScrollUpButton className="up" />
          <SelectGroup>
            <SelectLabel>Services</SelectLabel>
            <SelectItem value="oil">Oil Change</SelectItem>
            <SelectSeparator />
          </SelectGroup>
          <SelectScrollDownButton className="down" />
        </SelectContent>
      </Select>
    );

    const doc = container.ownerDocument;
    expect(screen.getByRole('combobox', { hidden: true })).toHaveClass('custom-select');
    expect(doc.querySelector('[data-radix-select-viewport]')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getAllByText('Oil Change').length).toBeGreaterThan(0);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('renders select content with default popper positioning', () => {
    const { container } = render(
      <Select open value="brake">
        <SelectTrigger>
          <SelectValue placeholder="Choose service" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="brake">Brake Service</SelectItem>
        </SelectContent>
      </Select>
    );

    const doc = container.ownerDocument;
    expect(screen.getAllByText('Brake Service').length).toBeGreaterThan(0);
    expect(doc.querySelector('[data-radix-select-viewport]')).toBeInTheDocument();
  });

  it('renders breadcrumb slots, custom separator, ellipsis, and asChild links', () => {
    const { container } = render(
      <Breadcrumb className="custom-breadcrumb">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild className="custom-link">
              <button type="button">Dashboard</button>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="custom-separator">|</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbEllipsis className="custom-ellipsis" />
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage className="custom-page">Current</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
    );

    expect(screen.getByRole('navigation', { name: 'breadcrumb' })).toHaveClass('custom-breadcrumb');
    expect(screen.getByRole('button', { name: 'Dashboard' })).toHaveAttribute('data-slot', 'breadcrumb-link');
    expect(screen.getByRole('button', { name: 'Dashboard' })).toHaveClass('custom-link');
    expect(container.querySelector('.custom-separator')).toHaveTextContent('|');
    expect(container.querySelector('.custom-ellipsis')).toHaveAttribute('data-slot', 'breadcrumb-ellipsis');
    expect(screen.getByText('More')).toHaveClass('sr-only');
    expect(screen.getByRole('link', { name: 'Current' })).toHaveAttribute('aria-current', 'page');
  });
});
