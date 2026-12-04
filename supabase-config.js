// Supabase → Project Settings → API: вставь Project URL и ключ "anon public".
// Ключ anon публичный по задумке: данные защищает RLS из stage1.sql. Ключ service_role сюда НЕЛЬЗЯ.
window.SUPABASE_CONFIG = {
  url: 'https://ameswrxlqizmbasbiskd.supabase.co',
  anonKey: 'sb_publishable_qzMXBn4CRiTvJPpCQKakwA_ALfJXr_G',
};
