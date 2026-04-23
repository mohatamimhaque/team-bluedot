-- Seed data for BlueDot. Idempotent via slug upserts.

-- Settings ---------------------------------------------------------------
insert into public.site_settings (key, value) values
  ('hero', jsonb_build_object(
    'title', 'BlueDot',
    'tagline', 'A pale blue dot — a small team of researchers at the edge of planet, data, and people.',
    'subtitle', 'We build open tools and human-centered research across climate, cities, and computation.',
    'cta_primary', jsonb_build_object('label', 'Meet the team', 'href', '/team'),
    'cta_secondary', jsonb_build_object('label', 'See our work', 'href', '/projects')
  )),
  ('about', jsonb_build_object(
    'headline', 'We are BlueDot — a small collective for a complicated planet.',
    'body', 'BlueDot is an interdisciplinary research team. We work with scientists, municipalities, and communities to turn open data into tools that help people make better decisions. We publish openly, mentor generously, and try to do fewer things well.',
    'values', jsonb_build_array(
      jsonb_build_object('title', 'Open by default', 'body', 'Our code, data, and papers are public whenever we can manage it. Reproducibility is non-negotiable.'),
      jsonb_build_object('title', 'With, not for', 'body', 'We partner with the communities affected by the questions we work on. Research is a conversation.'),
      jsonb_build_object('title', 'Small and careful', 'body', 'We intentionally stay small. We try to be a good neighbor in every ecosystem we touch.')
    )
  )),
  ('contact', jsonb_build_object(
    'email', 'hello@bluedot.example',
    'location', 'Distributed · Europe & North America',
    'social', jsonb_build_object(
      'github', 'https://github.com/bluedot-research',
      'scholar', 'https://scholar.google.com/citations?user=bluedot',
      'linkedin', 'https://linkedin.com/company/bluedot-research'
    )
  ))
on conflict (key) do update set value = excluded.value, updated_at = now();

-- Members ---------------------------------------------------------------
insert into public.members (slug, full_name, role, title, affiliation, email, bio, interests, skills, social, is_active, sort_order)
values
  ('amara-okafor', 'Amara Okafor', 'Principal Investigator', 'Director, BlueDot Lab',
   'BlueDot Research', 'amara@bluedot.example',
   'Amara leads the group''s work on climate data infrastructure. Before BlueDot, she led the Open Earth Data initiative and held research posts in Lagos, Zurich, and Boston. She is happiest when a new dataset breaks an old assumption.',
   array['climate data','open science','remote sensing'],
   array['Python','PostGIS','systems design'],
   jsonb_build_object('github','https://github.com/amara-okafor','scholar','https://scholar.google.com/citations?user=amara','linkedin','https://linkedin.com/in/amaraokafor'),
   true, 10),

  ('jonas-lindqvist', 'Jonas Lindqvist', 'Postdoc', 'Postdoctoral Researcher, Urban Systems',
   'BlueDot Research', 'jonas@bluedot.example',
   'Jonas studies how cities respond to climate shocks — from heatwaves to floods — by combining sensor networks with participatory mapping. He previously worked at KTH Stockholm and the MIT Senseable City Lab.',
   array['urban climate','sensor networks','participatory design'],
   array['R','Arduino','GIS'],
   jsonb_build_object('github','https://github.com/jlindqvist','scholar','https://scholar.google.com/citations?user=jonas'),
   true, 20),

  ('priya-raman', 'Priya Raman', 'Research Engineer', 'Research Software Engineer',
   'BlueDot Research', 'priya@bluedot.example',
   'Priya builds the internal tools, pipelines, and visualization stack that power BlueDot''s open data releases. She cares deeply about reproducibility, accessibility, and the boring parts of science software that never get cited.',
   array['research software','data viz','reproducibility'],
   array['TypeScript','D3','Rust','Nix'],
   jsonb_build_object('github','https://github.com/priya-raman','linkedin','https://linkedin.com/in/priyaraman','website','https://priya.dev'),
   true, 30),

  ('sora-tanaka', 'Sora Tanaka', 'PhD Student', 'PhD Candidate, Climate Computation',
   'ETH Zürich · Visiting BlueDot', 'sora@bluedot.example',
   'Sora is finishing a PhD on probabilistic downscaling of climate model ensembles. She thinks a lot about uncertainty communication, and not enough about sleep.',
   array['climate modeling','uncertainty','bayesian methods'],
   array['Python','JAX','LaTeX'],
   jsonb_build_object('github','https://github.com/sora-tanaka','scholar','https://scholar.google.com/citations?user=sora'),
   true, 40),

  ('maeve-ferguson', 'Maeve Ferguson', 'PhD Student', 'PhD Candidate, Human-AI Interaction',
   'University of Edinburgh · Visiting BlueDot', 'maeve@bluedot.example',
   'Maeve researches how domain scientists work with large language models in practice. Her recent work looks at the failure modes of LLM-assisted data analysis in small research teams.',
   array['HCI','LLMs','scientific workflows'],
   array['TypeScript','Figma','mixed-methods research'],
   jsonb_build_object('github','https://github.com/maeve-ferguson','linkedin','https://linkedin.com/in/maeveferguson'),
   true, 50),

  ('rafael-duarte', 'Rafael Duarte', 'Collaborator', 'Independent Designer & Cartographer',
   'Lisbon, Portugal', null,
   'Rafael is a long-standing collaborator on BlueDot''s visual identity and cartographic storytelling. He helped design the first open flood atlas for the Tagus basin.',
   array['design','cartography','editorial'],
   array['design systems','QGIS','letterpress'],
   jsonb_build_object('website','https://rafaelduarte.example','linkedin','https://linkedin.com/in/rafaelduarte'),
   true, 60),

  ('elena-varga', 'Elena Varga', 'Alumni', 'Former Postdoc',
   'Now at University of Vienna', null,
   'Elena was a postdoc with BlueDot from 2021–2024, working on open soil-moisture datasets for Central Europe. She now leads her own group on water security.',
   array['hydrology','open data'],
   array['Python','R'],
   jsonb_build_object('scholar','https://scholar.google.com/citations?user=elena'),
   true, 70)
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
  is_active = excluded.is_active,
  sort_order = excluded.sort_order,
  updated_at = now();

-- Projects --------------------------------------------------------------
insert into public.projects (slug, title, summary, description, status, tags, links, started_on, sort_order)
values
  ('open-earth-atlas', 'Open Earth Atlas',
   'A public, reproducible atlas of climate observations stitched from open satellite archives.',
   'Open Earth Atlas is a long-running effort to publish a single, openly-licensed climate observation atlas that researchers and educators can cite. It combines ERA5, MODIS, and Sentinel archives into a small set of analysis-ready data cubes with careful provenance metadata. Everything — the pipelines, the cubes, the docs — is public.',
   'active', array['climate','open data','remote sensing'],
   jsonb_build_object('github','https://github.com/bluedot-research/open-earth-atlas','paper','https://doi.org/10.5281/zenodo.example','site','https://atlas.bluedot.example'),
   '2023-01-15', 10),

  ('urban-heat-witness', 'Urban Heat Witness',
   'Low-cost sensor kits and a mapping app for communities to document urban heat inequity.',
   'Urban Heat Witness pairs a $35 open-hardware sensor kit with a civic mapping app. Volunteers deploy the kits during heat waves; the resulting data is published as a community-governed dataset. The project was co-designed with residents in three pilot cities.',
   'active', array['urban','sensors','community science'],
   jsonb_build_object('github','https://github.com/bluedot-research/urban-heat-witness','site','https://heatwitness.bluedot.example'),
   '2024-05-01', 20),

  ('small-worlds', 'Small Worlds',
   'An exploration of LLM-assisted analysis in small, domain-specialist research teams.',
   'Small Worlds is a qualitative and systems study of how researchers in 3–5 person labs actually use LLMs in their day-to-day work. We publish the interview corpus (with consent), a set of reproducible benchmarks, and a tooling recommendation report.',
   'active', array['HCI','LLMs','research methods'],
   jsonb_build_object('paper','https://arxiv.org/abs/2509.00000'),
   '2024-10-01', 30),

  ('tagus-flood-atlas', 'Tagus Flood Atlas',
   'An open atlas of historical floods along the Tagus basin.',
   'A three-year collaboration with riverine communities in Portugal and Spain to document historical floods, pairing oral history with hydrological reconstruction. The published atlas has been adopted by two regional governments for planning.',
   'completed', array['hydrology','cartography','community'],
   jsonb_build_object('site','https://tagus.bluedot.example','paper','https://doi.org/10.5281/zenodo.tagus'),
   '2021-06-01', 40)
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

-- Project members ------------------------------------------------------
insert into public.project_members (project_id, member_id, role)
select p.id, m.id, x.role
from (values
  ('open-earth-atlas','amara-okafor','Lead'),
  ('open-earth-atlas','priya-raman','Engineering'),
  ('open-earth-atlas','sora-tanaka','Research'),
  ('urban-heat-witness','jonas-lindqvist','Lead'),
  ('urban-heat-witness','priya-raman','Engineering'),
  ('urban-heat-witness','rafael-duarte','Design'),
  ('small-worlds','maeve-ferguson','Lead'),
  ('small-worlds','amara-okafor','Advisor'),
  ('tagus-flood-atlas','elena-varga','Lead'),
  ('tagus-flood-atlas','rafael-duarte','Cartography')
) as x(project_slug, member_slug, role)
join public.projects p on p.slug = x.project_slug
join public.members  m on m.slug = x.member_slug
on conflict (project_id, member_id) do update set role = excluded.role;

-- Events ---------------------------------------------------------------
insert into public.events (slug, title, description, location, starts_at, ends_at, link_url, type, is_featured)
values
  ('bluedot-open-house-spring-2026', 'BlueDot Open House — Spring 2026',
   'An afternoon of lightning talks, posters, and open discussion on our current projects. All welcome — researchers, students, and curious neighbors.',
   'Lisbon, Portugal', (now() + interval '28 days'), (now() + interval '28 days' + interval '4 hours'),
   'https://lu.ma/bluedot-openhouse', 'open-house', true),

  ('climate-data-workshop-2026', 'Workshop: Reproducible Climate Data Pipelines',
   'A hands-on, two-day workshop on building reproducible data pipelines for climate science. Limited to 24 participants.',
   'Online', (now() + interval '60 days'), (now() + interval '61 days'),
   'https://bluedot.example/workshop', 'workshop', false),

  ('agu-2025-talk', 'Talk: Open Earth Atlas at AGU 2025',
   'Amara presents early results from the Open Earth Atlas pipeline at the AGU Fall Meeting.',
   'New Orleans, LA', (now() - interval '120 days'), (now() - interval '120 days' + interval '45 minutes'),
   'https://agu.confex.com/agu/2025', 'talk', false)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  location = excluded.location,
  starts_at = excluded.starts_at,
  ends_at = excluded.ends_at,
  link_url = excluded.link_url,
  type = excluded.type,
  is_featured = excluded.is_featured,
  updated_at = now();

-- News -----------------------------------------------------------------
insert into public.news_posts (slug, title, excerpt, content, is_published, published_at, tags)
values
  ('open-earth-atlas-v0-3', 'Open Earth Atlas v0.3 is here',
   'Smaller cubes, better provenance, and a brand new quickstart.',
   E'We just published v0.3 of the Open Earth Atlas. This release focuses on three things:\n\n- Smaller, analysis-ready NetCDF cubes for common climate variables\n- A provenance manifest shipped with every cube\n- A new quickstart that works in a single notebook\n\nYou can install it today from PyPI. As always, the full pipeline and the cubes themselves are openly licensed.',
   true, now() - interval '7 days', array['release','climate']),

  ('welcome-maeve', 'Welcome Maeve Ferguson to BlueDot',
   'Maeve joins us for a year as a visiting PhD student from Edinburgh.',
   'We are very happy to welcome Maeve Ferguson to the group for the coming year. Maeve is a PhD candidate at the University of Edinburgh working at the intersection of HCI and LLMs. During her time with BlueDot she will lead the Small Worlds project.',
   true, now() - interval '21 days', array['team']),

  ('summer-reading', 'Our summer reading list',
   'Five papers and three books the team has been passing around this summer.',
   E'A quick note from the team — here''s what we''ve been reading.\n\n1. _A Vision for Research Software_ (Clark et al., 2024)\n2. _Situated LLMs_ (Ferguson, 2025 — yes, shameless plug)\n3. _Atlas of Uncertain Places_ (Duarte, 2024)\n\nHappy to hear what you''ve been reading — drop us a line.',
   true, now() - interval '45 days', array['notes','reading'])
on conflict (slug) do update set
  title = excluded.title,
  excerpt = excluded.excerpt,
  content = excluded.content,
  is_published = excluded.is_published,
  published_at = excluded.published_at,
  tags = excluded.tags,
  updated_at = now();

-- Media (no images yet, placeholder-free: only seed if they have URLs)
-- Intentionally left empty — the admin can upload images via the dashboard.
