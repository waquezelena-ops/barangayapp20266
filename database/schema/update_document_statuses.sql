-- 1. Update the check constraint for documents status
ALTER TABLE public.documents DROP CONSTRAINT IF EXISTS documents_status_check;

ALTER TABLE public.documents ADD CONSTRAINT documents_status_check 
  CHECK (status IN ('pending', 'payment_verification', 'processing', 'ready', 'claimed', 'rejected', 'cancelled'));

-- 2. Optional: Migration of existing data to new standardized values
-- If you have 'ready_for_pickup' or 'processed' in your manual data, run these:
UPDATE public.documents SET status = 'ready' WHERE status = 'ready_for_pickup';
UPDATE public.documents SET status = 'claimed' WHERE status = 'processed';

-- 3. Update RLS (if needed, though usually status doesn't affect SELECT policy logic unless restricted)
-- No changes needed to existing RLS as they are role-based.
