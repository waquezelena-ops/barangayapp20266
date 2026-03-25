-- BARANGAY HUB: DEEP LOGIC SYNC
-- Standardizing profiles and documents for frontend compatibility.

-- 1. Profiles Enhancement
DO $$
BEGIN
    -- Add fullname if it doesn't exist (some code uses full_name, some fullname)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'fullname') THEN
        ALTER TABLE public.profiles ADD COLUMN fullname TEXT;
        UPDATE public.profiles SET fullname = full_name WHERE fullname IS NULL;
    END IF;

    -- Add mobilenumber
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'mobilenumber') THEN
        ALTER TABLE public.profiles ADD COLUMN mobilenumber TEXT;
    END IF;

    -- Add brgyid
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'brgyid') THEN
        ALTER TABLE public.profiles ADD COLUMN brgyid TEXT;
    END IF;

    -- Add birthday
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'birthday') THEN
        ALTER TABLE public.profiles ADD COLUMN birthday DATE;
    END IF;
    
    -- Add resetToken and tokenExpiry for manual reset logic (found in AuthContext)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'resetToken') THEN
        ALTER TABLE public.profiles ADD COLUMN "resetToken" TEXT;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'tokenExpiry') THEN
        ALTER TABLE public.profiles ADD COLUMN "tokenExpiry" TIMESTAMPTZ;
    END IF;
END $$;

-- 2. Documents Enhancement
DO $$
BEGIN
    -- Add payment_status
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'payment_status') THEN
        ALTER TABLE public.documents ADD COLUMN payment_status TEXT DEFAULT 'unpaid';
    END IF;

    -- Add rejection_reason
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'rejection_reason') THEN
        ALTER TABLE public.documents ADD COLUMN rejection_reason TEXT;
    END IF;

    -- Ensure residentid exists (some migrations might have used resident_id)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'residentid') THEN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'documents' AND column_name = 'resident_id') THEN
             ALTER TABLE public.documents RENAME COLUMN resident_id TO residentid;
        ELSE
             ALTER TABLE public.documents ADD COLUMN residentid TEXT REFERENCES public.profiles(id);
        END IF;
    END IF;
END $$;

-- 3. Inventory Standardization (Fix quantity vs stock names)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory' AND column_name = 'min_stock') THEN
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'inventory' AND column_name = 'min_stock_level') THEN
            ALTER TABLE public.inventory RENAME COLUMN min_stock_level TO min_stock;
        END IF;
    END IF;
END $$;
