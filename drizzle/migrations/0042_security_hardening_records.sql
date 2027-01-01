-- Helper: true when the statement comes from a browser/API caller (not server-side privileged code).
CREATE OR REPLACE FUNCTION public.request_is_client()
RETURNS boolean LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT coalesce(
    coalesce(
      nullif(current_setting('request.jwt.claim.role', true), ''),
      nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role'
    ) IN ('authenticated','anon'), false)
$$;

-- 1. System-set creation dates ------------------------------------------------
CREATE OR REPLACE FUNCTION public.stamp_created_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF public.request_is_client() THEN
    IF TG_OP = 'INSERT' THEN NEW.created_at := now();
    ELSE NEW.created_at := OLD.created_at;
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS property_listings_stamp_created ON public.property_listings;
CREATE TRIGGER property_listings_stamp_created BEFORE INSERT OR UPDATE ON public.property_listings
  FOR EACH ROW EXECUTE FUNCTION public.stamp_created_at();
DROP TRIGGER IF EXISTS maintenance_tickets_stamp_created ON public.maintenance_tickets;
CREATE TRIGGER maintenance_tickets_stamp_created BEFORE INSERT OR UPDATE ON public.maintenance_tickets
  FOR EACH ROW EXECUTE FUNCTION public.stamp_created_at();
DROP TRIGGER IF EXISTS beta_feedback_stamp_created ON public.beta_feedback;
CREATE TRIGGER beta_feedback_stamp_created BEFORE INSERT ON public.beta_feedback
  FOR EACH ROW EXECUTE FUNCTION public.stamp_created_at();
DROP TRIGGER IF EXISTS compliance_audits_stamp_created ON public.compliance_audits;
CREATE TRIGGER compliance_audits_stamp_created BEFORE INSERT ON public.compliance_audits
  FOR EACH ROW EXECUTE FUNCTION public.stamp_created_at();

-- 2. Receipts: record once, never edit or delete -------------------------------
CREATE OR REPLACE FUNCTION public.stamp_receipt_times()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF public.request_is_client() THEN
    NEW.issued_at := now();
    NEW.created_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS tenancy_receipts_stamp_times ON public.tenancy_receipts;
CREATE TRIGGER tenancy_receipts_stamp_times BEFORE INSERT ON public.tenancy_receipts
  FOR EACH ROW EXECUTE FUNCTION public.stamp_receipt_times();

DROP POLICY IF EXISTS "Landlord can manage receipts" ON public.tenancy_receipts;
CREATE POLICY "Landlord can record receipts" ON public.tenancy_receipts
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.passport_shares ps
    JOIN public.property_listings pl ON pl.id = ps.listing_id
    WHERE ps.id = tenancy_receipts.share_id AND pl.landlord_id = auth.uid()));

-- 3. Notices to quit ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_tenancy_notice()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_landlord uuid;
  v_tenant uuid;
  v_side text;
BEGIN
  IF v_uid IS NULL OR NOT public.request_is_client() THEN RETURN NEW; END IF;
  SELECT pl.landlord_id, ps.tenant_id INTO v_landlord, v_tenant
    FROM public.passport_shares ps
    JOIN public.property_listings pl ON pl.id = ps.listing_id
   WHERE ps.id = NEW.share_id;
  v_side := CASE WHEN v_uid = v_landlord THEN 'landlord' WHEN v_uid = v_tenant THEN 'tenant' END;
  IF v_side IS NULL THEN RAISE EXCEPTION 'You are not a party to this tenancy'; END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.served_by := v_uid;
    NEW.served_by_role := v_side;
    NEW.acknowledged_at := NULL;
    NEW.acknowledged_by := NULL;
    NEW.withdrawn_at := NULL;
    NEW.created_at := now();
    RETURN NEW;
  END IF;

  IF NEW.share_id IS DISTINCT FROM OLD.share_id
     OR NEW.served_by IS DISTINCT FROM OLD.served_by
     OR NEW.served_by_role IS DISTINCT FROM OLD.served_by_role
     OR NEW.served_on IS DISTINCT FROM OLD.served_on
     OR NEW.notice_weeks IS DISTINCT FROM OLD.notice_weeks
     OR NEW.end_date IS DISTINCT FROM OLD.end_date
     OR NEW.reason IS DISTINCT FROM OLD.reason
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'A recorded notice cannot be changed';
  END IF;

  IF NEW.acknowledged_at IS DISTINCT FROM OLD.acknowledged_at
     OR NEW.acknowledged_by IS DISTINCT FROM OLD.acknowledged_by THEN
    IF OLD.acknowledged_at IS NOT NULL THEN
      RAISE EXCEPTION 'This notice has already been acknowledged';
    END IF;
    IF v_side = OLD.served_by_role OR NEW.acknowledged_at IS NULL THEN
      RAISE EXCEPTION 'Only the person who received the notice can acknowledge it';
    END IF;
    NEW.acknowledged_at := now();
    NEW.acknowledged_by := v_uid;
  END IF;

  IF NEW.withdrawn_at IS DISTINCT FROM OLD.withdrawn_at THEN
    IF OLD.withdrawn_at IS NOT NULL OR NEW.withdrawn_at IS NULL THEN
      RAISE EXCEPTION 'This notice has already been withdrawn';
    END IF;
    IF v_side <> OLD.served_by_role THEN
      RAISE EXCEPTION 'Only the person who served the notice can withdraw it';
    END IF;
    NEW.withdrawn_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS tenancy_notices_guard ON public.tenancy_notices;
CREATE TRIGGER tenancy_notices_guard BEFORE INSERT OR UPDATE ON public.tenancy_notices
  FOR EACH ROW EXECUTE FUNCTION public.guard_tenancy_notice();

-- 4. Tenants cannot close or reopen a tenancy ------------------------------------
CREATE OR REPLACE FUNCTION public.guard_tenant_tenancy_status()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() = OLD.tenant_id AND public.request_is_client() THEN
    IF NEW.tenancy_status IS DISTINCT FROM OLD.tenancy_status
       AND (OLD.tenancy_status = 'completed' OR NEW.tenancy_status NOT IN ('active','notice_served')) THEN
      RAISE EXCEPTION 'Only the landlord can close or reopen a tenancy';
    END IF;
    IF NEW.tenancy_completed_at IS DISTINCT FROM OLD.tenancy_completed_at THEN
      RAISE EXCEPTION 'Only the landlord can close or reopen a tenancy';
    END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS passport_shares_guard_tenancy_status ON public.passport_shares;
CREATE TRIGGER passport_shares_guard_tenancy_status BEFORE UPDATE ON public.passport_shares
  FOR EACH ROW EXECUTE FUNCTION public.guard_tenant_tenancy_status();

-- 5. New applications always start pending, on an advertised home ----------------
DROP POLICY IF EXISTS "Tenants insert their own shares" ON public.passport_shares;
CREATE POLICY "Tenants insert their own shares" ON public.passport_shares
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = tenant_id
    AND status = 'pending'::public.share_status
    AND lease_status IS NULL
    AND lease_kind = 'standard'
    AND deposit_status = 'awaiting'
    AND rent_status = 'awaiting'
    AND tenancy_status = 'active'
    AND formal_application_at IS NULL
    AND landlord_checks_confirmed_at IS NULL
    AND lease_signed_at IS NULL
    AND tenancy_completed_at IS NULL
    AND EXISTS (SELECT 1 FROM public.property_listings pl
                 WHERE pl.id = passport_shares.listing_id AND pl.is_published = true)
  );

-- 6. Move-out inspection: tenant may only dispute and comment ---------------------
CREATE OR REPLACE FUNCTION public.guard_tenant_inventory_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.request_is_client() THEN RETURN NEW; END IF;
  IF EXISTS (
    SELECT 1 FROM public.passport_shares ps
    JOIN public.property_listings pl ON pl.id = ps.listing_id
    WHERE ps.id = OLD.share_id AND pl.landlord_id = auth.uid()
  ) THEN
    IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN NEW.created_at := OLD.created_at; END IF;
    RETURN NEW;
  END IF;
  IF (to_jsonb(NEW) - 'tenant_disputed' - 'tenant_comment' - 'updated_at')
     IS DISTINCT FROM (to_jsonb(OLD) - 'tenant_disputed' - 'tenant_comment' - 'updated_at') THEN
    RAISE EXCEPTION 'Only the landlord can change the inventory record';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS tenancy_inventory_guard_tenant ON public.tenancy_inventory_items;
CREATE TRIGGER tenancy_inventory_guard_tenant BEFORE UPDATE ON public.tenancy_inventory_items
  FOR EACH ROW EXECUTE FUNCTION public.guard_tenant_inventory_update();

-- 7. Deposit settlement: only the tenant answers, once per proposal ---------------
CREATE OR REPLACE FUNCTION public.guard_tenant_settlement_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_landlord boolean;
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    NEW.tenant_response := NULL;
    NEW.tenant_responded_at := NULL;
    NEW.tenant_comment := NULL;
    RETURN NEW;
  END IF;
  v_landlord := EXISTS (
    SELECT 1 FROM public.passport_shares ps
    JOIN public.property_listings pl ON pl.id = ps.listing_id
    WHERE ps.id = OLD.share_id AND pl.landlord_id = auth.uid());
  IF v_landlord THEN
    IF NEW.share_id IS DISTINCT FROM OLD.share_id THEN
      RAISE EXCEPTION 'A settlement cannot be moved to another tenancy';
    END IF;
    IF NEW.tenant_comment IS DISTINCT FROM OLD.tenant_comment THEN
      RAISE EXCEPTION 'Only the tenant can record a response';
    END IF;
    IF NEW.deposit_total IS DISTINCT FROM OLD.deposit_total
       OR NEW.deductions IS DISTINCT FROM OLD.deductions
       OR NEW.proposed_return IS DISTINCT FROM OLD.proposed_return THEN
      -- A changed proposal needs a fresh answer from the tenant.
      NEW.tenant_response := NULL;
      NEW.tenant_responded_at := NULL;
    ELSIF (NEW.tenant_response IS DISTINCT FROM OLD.tenant_response AND NEW.tenant_response IS NOT NULL)
       OR (NEW.tenant_responded_at IS DISTINCT FROM OLD.tenant_responded_at AND NEW.tenant_responded_at IS NOT NULL) THEN
      RAISE EXCEPTION 'Only the tenant can record a response';
    END IF;
    RETURN NEW;
  END IF;
  -- Tenants may only record their response and comment.
  IF NEW.share_id IS DISTINCT FROM OLD.share_id
     OR NEW.deposit_total IS DISTINCT FROM OLD.deposit_total
     OR NEW.deductions IS DISTINCT FROM OLD.deductions
     OR NEW.proposed_return IS DISTINCT FROM OLD.proposed_return
     OR NEW.proposed_at IS DISTINCT FROM OLD.proposed_at
     OR NEW.scheme_dispute_ref IS DISTINCT FROM OLD.scheme_dispute_ref
     OR NEW.returned_at IS DISTINCT FROM OLD.returned_at
     OR NEW.return_method IS DISTINCT FROM OLD.return_method
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Only the landlord can change the deposit settlement details';
  END IF;
  IF OLD.tenant_response IS NOT NULL
     AND (NEW.tenant_response IS DISTINCT FROM OLD.tenant_response
          OR NEW.tenant_comment IS DISTINCT FROM OLD.tenant_comment
          OR NEW.tenant_responded_at IS DISTINCT FROM OLD.tenant_responded_at) THEN
    RAISE EXCEPTION 'You have already responded to this settlement';
  END IF;
  IF NEW.tenant_response IS NOT NULL AND NEW.tenant_response NOT IN ('agreed','disputed') THEN
    RAISE EXCEPTION 'Invalid response';
  END IF;
  IF NEW.tenant_response IS NOT NULL AND OLD.tenant_response IS NULL THEN
    NEW.tenant_responded_at := now();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_tenant_settlement_update ON public.tenancy_deposit_settlements;
CREATE TRIGGER trg_guard_tenant_settlement_update BEFORE INSERT OR UPDATE ON public.tenancy_deposit_settlements
  FOR EACH ROW EXECUTE FUNCTION public.guard_tenant_settlement_update();

-- 8. Certificates only on the landlord's own home ---------------------------------
DROP POLICY IF EXISTS "Landlords manage their own certificates" ON public.property_certificates;
CREATE POLICY "Landlords manage their own certificates" ON public.property_certificates
  FOR ALL TO authenticated
  USING (auth.uid() = landlord_id)
  WITH CHECK (
    auth.uid() = landlord_id
    AND EXISTS (SELECT 1 FROM public.property_listings p
                 WHERE p.id = property_certificates.property_id AND p.landlord_id = auth.uid()));

-- 9. Landlord activity log is written only by the app's own function ---------------
DROP POLICY IF EXISTS "Landlords insert their own funnel events" ON public.landlord_funnel_events;
REVOKE INSERT, UPDATE, DELETE ON public.landlord_funnel_events FROM authenticated, anon;

-- 10. Profiles: withdrawal ends access; phone is owner-only ------------------------
DROP POLICY IF EXISTS "Tenants view landlord profiles they applied to" ON public.profiles;
CREATE POLICY "Tenants view landlord profiles they applied to" ON public.profiles
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.passport_shares ps
    JOIN public.property_listings pl ON pl.id = ps.listing_id
    WHERE pl.landlord_id = profiles.id AND ps.tenant_id = auth.uid() AND ps.withdrawn_at IS NULL));

REVOKE SELECT ON public.profiles FROM authenticated, anon;
GRANT SELECT (id, full_name, account_type, created_at, updated_at, hear_about_us, welcome_email_sent_at)
  ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.get_my_phone()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT phone FROM public.profiles WHERE id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.get_my_phone() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_phone() TO authenticated;

-- 11. Compliance check: private one-off code for attaching an email ----------------
ALTER TABLE public.compliance_audits ADD COLUMN IF NOT EXISTS claim_token_hash text;
ALTER TABLE public.compliance_audits ADD CONSTRAINT compliance_audits_claim_token_hash_len
  CHECK (claim_token_hash IS NULL OR length(claim_token_hash) = 64);
