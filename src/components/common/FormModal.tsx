import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface FormModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  onSubmit?: (e: React.FormEvent) => void | Promise<void>;
  submitText?: string;
  contentClassName?: string;
  bodyClassName?: string;
  viewOnly?: boolean;

  hideFooter?: boolean;
}

export function FormModal({
  isOpen,
  onClose,
  title,
  children,
  onSubmit,
  submitText = "Save",
  contentClassName,
  bodyClassName,
  viewOnly = false,
  hideFooter = false,
}: FormModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-155 p-0 overflow-hidden bg-white rounded-xl gap-0 border-0 shadow-lg">
        <DialogHeader className="px-6 py-5 border-b border-gray-100 flex flex-row items-center justify-between m-0">
          <DialogTitle className="text-xl font-semibold text-black! opacity-100! m-0 leading-none">{title}</DialogTitle>
        </DialogHeader>

        <form aria-label={title} onSubmit={(e) => {
          e.preventDefault();

          if (onSubmit) {
            void onSubmit(e);
          }
        }} className={cn("flex flex-col m-0", contentClassName)}>
          <div className={cn("px-6 py-6 space-y-5 max-h-[70vh] overflow-y-auto", bodyClassName)}>
            {children}
          </div>

          {!hideFooter && <div className="px-6 pb-6 pt-2 bg-white m-0 flex gap-3">
            {viewOnly ? (
              <button
                type="button"
                onClick={onClose}
                className="w-full cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 py-3.5 rounded-xl font-semibold transition-colors text-[15px]"
              >
                Close
              </button>
            ) : (
              <div className="flex w-full gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 w-full cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 py-3.5 rounded-xl font-semibold transition-colors text-[15px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 w-full cursor-pointer bg-[#4f00ff] hover:bg-[#3c00c3] text-white py-3.5 rounded-xl font-semibold transition-colors text-[15px]"
                >
                  {submitText}
                </button>
              </div>
            )}
          </div>}
        </form>
      </DialogContent>
    </Dialog>
  );
}