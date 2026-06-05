import type { ReactNode } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string | ReactNode;
    description?: string | ReactNode;
    confirmText?: string;
    cancelText?: string;
    confirmVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
    isLoading?: boolean;
    onConfirm: () => void;
    onCancel?: () => void;
    icon?: ReactNode;
    children?: ReactNode;
    footer?: ReactNode;
    isDestructive?: boolean;
}

export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmText = "Confirm",
    cancelText = "Cancel",
    confirmVariant,
    isLoading = false,
    onConfirm,
    onCancel,
    icon,
    children,
    footer,
    isDestructive = false,
}: ConfirmDialogProps) {
    // Determine variant based on isDestructive if confirmVariant isn't explicitly provided
    const resolvedVariant = confirmVariant || (isDestructive ? "destructive" : "default");

    const handleCancel = () => {
        if (onCancel) {
            onCancel();
        } else {
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader className="gap-2">
                    <div className="flex items-center gap-3">
                        {icon && <div className="shrink-0">{icon}</div>}
                        <DialogTitle className="!text-black !opacity-100 font-bold text-lg">{title}</DialogTitle>
                    </div>
                    {description && (
                        <DialogDescription>
                            {description}
                        </DialogDescription>
                    )}
                </DialogHeader>

                {children && (
                    <div className="py-2">
                        {children}
                    </div>
                )}

                {footer ? (
                    <DialogFooter>
                        {footer}
                    </DialogFooter>
                ) : (
                    <DialogFooter className="bg-transparent border-t-0 sm:justify-end">
                        <Button
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isLoading}
                        >
                            {cancelText}
                        </Button>
                        <Button
                            variant={resolvedVariant}
                            onClick={onConfirm}
                            disabled={isLoading}
                            className={cn(
                                isDestructive && "bg-red-600 hover:bg-red-700 text-white"
                            )}
                        >
                            {isLoading ? "Processing..." : confirmText}
                        </Button>
                    </DialogFooter>
                )}
            </DialogContent>
        </Dialog>
    );
}