CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO public.utilisateur (nom, prenom, email, mot_de_passe_hash, id_role)
VALUES
  ('Demo', 'Moderateur',  'moderateur@example.com',  public.crypt('Demo1234!', public.gen_salt('bf', 10)), 2),
  ('Demo', 'Agent',       'agent@example.com',       public.crypt('Demo1234!', public.gen_salt('bf', 10)), 3),
  ('Demo', 'Responsable', 'responsable@example.com', public.crypt('Demo1234!', public.gen_salt('bf', 10)), 4),
  ('Demo', 'Admin',       'admin@example.com',       public.crypt('Demo1234!', public.gen_salt('bf', 10)), 5)
ON CONFLICT (email) DO NOTHING;