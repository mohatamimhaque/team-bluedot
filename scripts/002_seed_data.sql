-- Seed data for BlueDot team portfolio
-- Uses upserts so it is safe to re-run.

-- Site settings ----------------------------------------------------
insert into public.site_settings (key, value) values
  ('hero', jsonb_build_object(
    'eyebrow', 'BlueDot Research Collective',
    'title', 'Building the next generation of intelligent systems.',
    'subtitle', 'We are a research team exploring machine learning, data systems, and human-centered AI. We publish, we ship, and we teach.',
    'cta_label', 'Meet the team',
    'cta_href', '/team'
  )),
  ('about', jsonb_build_object(
    'heading', 'About BlueDot',
    'body', 'BlueDot is a collective of researchers, engineers, and students working at the intersection of machine learning and real-world systems. We believe great research comes from small, mission-driven teams that ship.',
    'mission', 'Advance trustworthy AI through open research, reproducible experiments, and practical tooling.',
    'values', jsonb_build_array(
      jsonb_build_object('title', 'Open by default', 'body', 'We publish code, datasets, and findings so others can build on what we learn.'),
      jsonb_build_object('title', 'Rigor over hype', 'body', 'We evaluate carefully, report honestly, and prefer boring methods that work.'),
      jsonb_build_object('title', 'People first', 'body', 'We invest in mentorship, collaboration, and long-term careers over short-term wins.')
    )
  )),
  ('contact', jsonb_build_object(
    'email', 'hello@bluedot.team',
    'address', 'Department of Computer Science, Building A, Room 204',
    'social', jsonb_build_object(
      'github', 'https://github.com/bluedot',
      'twitter', 'https://twitter.com/bluedot',
      'linkedin', 'https://linkedin.com/company/bluedot'
    )
  ))
on conflict (key) do update set value = excluded.value, updated_at = now();

-- Members ----------------------------------------------------------
insert into public.members (slug, full_name, role, title, affiliation, email, bio, interests, skills, social, sort_order) values
  ('ada-chen', 'Ada Chen', 'Leader', 'Principal Investigator', 'BlueDot Lab', 'ada@bluedot.team',
   'Ada leads BlueDot and advises the team on research direction. Her work focuses on robust machine learning and human-AI interaction.',
   array['Robust ML','Human-AI interaction','Evaluation'],
   array['PyTorch','JAX','Causal inference'],
   jsonb_build_object('github','https://github.com/adachen','linkedin','https://linkedin.com/in/adachen','scholar','https://scholar.google.com/'), 1),
  ('marcus-lee', 'Marcus Lee', 'Co-leader', 'Senior Researcher', 'BlueDot Lab', 'marcus@bluedot.team',
   'Marcus coordinates engineering and systems research at BlueDot. He builds the infrastructure that makes our experiments reproducible.',
   array['ML systems','Distributed training','Retrieval'],
   array['Rust','CUDA','Postgres'],
   jsonb_build_object('github','https://github.com/marcuslee','linkedin','https://linkedin.com/in/marcuslee'), 2),
  ('priya-shah', 'Priya Shah', 'Member', 'PhD Candidate', 'BlueDot Lab', 'priya@bluedot.team',
   'Priya studies representation learning and transfer across domains, with a focus on low-resource settings.',
   array['Representation learning','Transfer learning','NLP'],
   array['PyTorch','Transformers','Python'],
   jsonb_build_object('github','https://github.com/priyashah','twitter','https://twitter.com/priyashah'), 3),
  ('jonas-weber', 'Jonas Weber', 'Member', 'PhD Candidate', 'BlueDot Lab', 'jonas@bluedot.team',
   'Jonas researches data-centric ML and benchmarks. He maintains our internal evaluation stack.',
   array['Data-centric ML','Benchmarks','Evaluation'],
   array['Python','DuckDB','Airflow'],
   jsonb_build_object('github','https://github.com/jonasweber'), 4),
  ('sofia-romero', 'Sofia Romero', 'Member', 'MSc Researcher', 'BlueDot Lab', 'sofia@bluedot.team',
   'Sofia works on interpretable models for scientific applications, collaborating with biologists and physicists.',
   array['Interpretability','Scientific ML'],
   array['PyTorch','SHAP','R'],
   jsonb_build_object('linkedin','https://linkedin.com/in/sofiaromero'), 5),
  ('tomas-kovac', 'Tomas Kovac', 'Member', 'Research Engineer', 'BlueDot Lab', 'tomas@bluedot.team',
   'Tomas builds and scales the lab''s training and serving infrastructure.',
   array['Infra','Serving','Observability'],
   array['Kubernetes','Go','Terraform'],
   jsonb_build_object('github','https://github.com/tomask'), 6),
  ('hana-ito', 'Hana Ito', 'Alumni', 'Research Scientist @ Meridian', 'Meridian AI', null,
   'Hana was a founding member of BlueDot. She now leads an applied research group at Meridian.',
   array['Vision-language','Agents'],
   array['PyTorch','Ray','Triton'],
   jsonb_build_object('linkedin','https://linkedin.com/in/hanaito'), 7)
on conflict (slug) do update set
  full_name = excluded.full_name,
  role = excluded.role,
  title = excluded.title,
  affiliation = excluded.affiliation,
  email = excluded.email,
  bio = excluded.bio,
  interests = excluded.interests,
  skills = excluded.skills,
  social = excluded.social,
  sort_order = excluded.sort_order,
  updated_at = now();

-- Projects ---------------------------------------------------------
insert into public.projects (slug, title, summary, description, status, tags, links, started_on, sort_order) values
  ('atlas', 'Atlas: Robust Evaluation Harness', 'An open evaluation harness for robust ML benchmarks.',
   'Atlas provides a unified interface to run robustness evaluations across vision and language tasks. It includes reference implementations of 20+ benchmarks and a reproducible training suite.',
   'active', array['Evaluation','Robustness','Open source'],
   jsonb_build_object('github','https://github.com/bluedot/atlas','docs','https://bluedot.team/atlas'),
   '2024-02-01', 1),
  ('compass', 'Compass: Retrieval for Research Agents', 'Grounded retrieval for agentic research workflows.',
   'Compass is a retrieval stack purpose-built for long-horizon research agents. It combines hybrid search, citation tracking, and on-the-fly summarization.',
   'active', array['Retrieval','Agents','NLP'],
   jsonb_build_object('github','https://github.com/bluedot/compass','paper','https://arxiv.org/abs/0000.00000'),
   '2024-09-15', 2),
  ('beacon', 'Beacon: Scientific ML Toolkit', 'Interpretable models for scientific datasets.',
   'Beacon is a library of interpretable models and diagnostics designed for scientific collaborators in biology and physics.',
   'active', array['Scientific ML','Interpretability'],
   jsonb_build_object('github','https://github.com/bluedot/beacon'),
   '2025-03-01', 3),
  ('lodestar', 'Lodestar: Data-Centric Training', 'Tools to curate and iterate on training data.',
   'Lodestar focuses on the data-side of model development: curation, labeling, error analysis, and iteration tooling.',
   'completed', array['Data-centric ML','Tooling'],
   jsonb_build_object('github','https://github.com/bluedot/lodestar','paper','https://arxiv.org/abs/0000.00001'),
   '2023-06-01', 4)
on conflict (slug) do update set
  title = excluded.title,
  summary = excluded.summary,
  description = excluded.description,
  status = excluded.status,
  tags = excluded.tags,
  links = excluded.links,
  started_on = excluded.started_on,
  sort_order = excluded.sort_order,
  updated_at = now();

-- Project membership (optional demo links)
insert into public.project_members (project_id, member_id, role)
select p.id, m.id, 'lead'
from public.projects p, public.members m
where p.slug = 'atlas' and m.slug = 'ada-chen'
on conflict do nothing;

insert into public.project_members (project_id, member_id, role)
select p.id, m.id, 'contributor'
from public.projects p, public.members m
where p.slug = 'atlas' and m.slug in ('jonas-weber','sofia-romero')
on conflict do nothing;

insert into public.project_members (project_id, member_id, role)
select p.id, m.id, 'lead'
from public.projects p, public.members m
where p.slug = 'compass' and m.slug = 'marcus-lee'
on conflict do nothing;

insert into public.project_members (project_id, member_id, role)
select p.id, m.id, 'contributor'
from public.projects p, public.members m
where p.slug = 'compass' and m.slug = 'priya-shah'
on conflict do nothing;

insert into public.project_members (project_id, member_id, role)
select p.id, m.id, 'lead'
from public.projects p, public.members m
where p.slug = 'beacon' and m.slug = 'sofia-romero'
on conflict do nothing;

-- Events -----------------------------------------------------------
insert into public.events (slug, title, description, location, starts_at, ends_at, type, is_featured) values
  ('open-lab-day-2026', 'BlueDot Open Lab Day 2026',
   'A full day of open talks, poster sessions, and hands-on demos of the team''s research.',
   'Building A, Room 204', '2026-05-14 10:00:00+00', '2026-05-14 17:00:00+00', 'conference', true),
  ('weekly-reading-group', 'Weekly reading group',
   'Every Thursday we discuss a recent paper on robust ML or evaluation. Open to students and collaborators.',
   'Room 301, recurring', '2026-04-30 16:00:00+00', '2026-04-30 17:00:00+00', 'meetup', false),
  ('retrieval-workshop', 'Workshop: Retrieval for Research Agents',
   'Hands-on workshop on building grounded retrieval pipelines for research agents, using Compass.',
   'Virtual', '2026-06-10 14:00:00+00', '2026-06-10 17:00:00+00', 'workshop', false)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  starts_at = excluded.starts_at,
  ends_at = excluded.ends_at,
  type = excluded.type,
  is_featured = excluded.is_featured,
  updated_at = now();

-- News -------------------------------------------------------------
insert into public.news_posts (slug, title, excerpt, content, is_published, published_at, tags) values
  ('atlas-v1-released', 'Atlas v1.0 is here',
   'We''ve released Atlas v1, our open evaluation harness for robust ML benchmarks.',
   '## Atlas v1.0

We are thrilled to release **Atlas v1.0**. Atlas is an open evaluation harness that standardizes how we run robustness benchmarks across vision and language tasks.

### What''s new

- 20+ reference benchmarks
- Reproducible training recipes
- A fast CLI and Python API

Read the docs and try it out.',
   true, '2026-03-20 10:00:00+00', array['release','atlas']),
  ('compass-preprint', 'Compass preprint on arXiv',
   'Our work on grounded retrieval for research agents is now available as a preprint.',
   '## New preprint

We just posted **Compass: Retrieval for Research Agents** on arXiv. The paper introduces a hybrid retrieval stack for long-horizon agentic workflows.

Key results:

- +12% faithfulness vs. strong baselines
- 3x lower citation error rate
- Competitive latency under load',
   true, '2026-02-05 09:00:00+00', array['paper','compass']),
  ('welcoming-sofia', 'Welcoming Sofia to the team',
   'Sofia Romero joins BlueDot as an MSc researcher working on interpretable scientific ML.',
   '## Welcome, Sofia

We are excited to welcome **Sofia Romero** to BlueDot. Sofia joins us as an MSc researcher and will be working on Beacon, our scientific ML toolkit.',
   true, '2026-01-15 09:00:00+00', array['team'])
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content = excluded.content,
  is_published = excluded.is_published,
  published_at = excluded.published_at,
  tags = excluded.tags,
  updated_at = now();
