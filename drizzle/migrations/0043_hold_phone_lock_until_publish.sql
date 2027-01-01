-- Temporary: the published app still reads profiles.phone directly. Revoke again once the new version is live.
GRANT SELECT (phone) ON public.profiles TO authenticated;