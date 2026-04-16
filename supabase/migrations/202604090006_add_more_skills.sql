-- Expand skills catalog. Safe to run repeatedly.

insert into public.skills (slug, name, color)
values
  ('swimming', 'Swimming', '#2E86DE'),
  ('climbing', 'Climbing', '#7D6608'),
  ('badminton', 'Badminton', '#1ABC9C'),
  ('table-tennis', 'Table tennis', '#48C9B0'),
  ('chess', 'Chess', '#566573'),
  ('meditation', 'Meditation', '#AF7AC5'),
  ('pilates', 'Pilates', '#BB8FCE'),
  ('parkour', 'Parkour', '#E67E22'),
  ('acting', 'Acting', '#EC7063'),
  ('dance', 'Dance', '#F1948A'),
  ('beatboxing', 'Beatboxing', '#5D6D7E'),
  ('songwriting', 'Songwriting', '#A569BD'),
  ('podcasting', 'Podcasting', '#85929E'),
  ('copywriting', 'Copywriting', '#AAB7B8'),
  ('data-analysis', 'Data analysis', '#5DADE2'),
  ('machine-learning', 'Machine learning', '#2E86C1'),
  ('product-management', 'Product management', '#F5B041'),
  ('entrepreneurship', 'Entrepreneurship', '#D35400'),
  ('carpentry', 'Carpentry', '#A0522D'),
  ('gardening', 'Gardening', '#27AE60'),
  ('calligraphy', 'Calligraphy', '#7D3C98'),
  ('origami', 'Origami', '#F4D03F'),
  ('ceramics', 'Ceramics', '#D98880'),
  ('knitting', 'Knitting', '#C39BD3'),
  ('interior-design', 'Interior design', '#CD6155'),
  ('nutrition', 'Nutrition', '#58D68D'),
  ('first-aid', 'First aid', '#E74C3C'),
  ('negotiation', 'Negotiation', '#5D6D7E'),
  ('leadership', 'Leadership', '#34495E'),
  ('time-management', 'Time management', '#7FB3D5')
on conflict (slug) do update
set
  name = excluded.name,
  color = excluded.color;
