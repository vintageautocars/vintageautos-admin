import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface LeaveWarningDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  description?: string;
}

export function LeaveWarningDialog({ open, onCancel, onConfirm, description }: LeaveWarningDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Leave without saving?</DialogTitle>
          <DialogDescription>
            {description ??
              "You have unsaved changes. If you leave now, this information will be lost."}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            Stay on this page
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Leave anyway
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
