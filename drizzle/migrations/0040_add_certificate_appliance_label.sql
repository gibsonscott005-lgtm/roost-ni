ALTER TABLE public.property_certificates
  ADD COLUMN appliance_label text;

COMMENT ON COLUMN public.property_certificates.appliance_label IS 'Optional gas appliance or flue name; blank means the whole property. Used to keep separate current gas records and reminders.';