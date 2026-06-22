import { useToast } from '@/components/ui/toast/use-toast'
const { toast } = useToast();

export function addToast(variant, title, description, exactTimer = true) {
  const t = toast({ variant, title, description });
  if (exactTimer) setTimeout(() => t.dismiss(), 5000);
}