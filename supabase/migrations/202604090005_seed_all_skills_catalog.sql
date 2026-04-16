-- Canonical skills catalog seed. Safe to run repeatedly.
-- Keeps name/color synchronized for all app skills.

insert into public.skills (slug, name, color)
values
  ('guitar', 'Guitar', '#4ECDC4'),
  ('drums', 'Drums', '#FF6B6B'),
  ('skateboarding', 'Skateboarding', '#FFD93D'),
  ('drawing', 'Drawing', '#6C5CE7'),
  ('coding', 'Coding', '#5DADE2'),
  ('photography', 'Photography', '#E67E22'),
  ('piano', 'Piano', '#A569BD'),
  ('singing', 'Singing', '#F1948A'),
  ('music-production', 'Music production', '#5D6D7E'),
  ('dj', 'DJ', '#1ABC9C'),
  ('bass', 'Bass', '#2ECC71'),
  ('violin', 'Violin', '#E74C3C'),
  ('cello', 'Cello', '#8E44AD'),
  ('saxophone', 'Saxophone', '#D35400'),
  ('trumpet', 'Trumpet', '#F1C40F'),
  ('running', 'Running', '#16A085'),
  ('cycling', 'Cycling', '#3498DB'),
  ('yoga', 'Yoga', '#AF7AC5'),
  ('calisthenics', 'Calisthenics', '#2E86C1'),
  ('weightlifting', 'Weightlifting', '#B7950B'),
  ('martial-arts', 'Martial arts', '#C0392B'),
  ('boxing', 'Boxing', '#E67E22'),
  ('basketball', 'Basketball', '#E59866'),
  ('football', 'Football', '#7DCEA0'),
  ('tennis', 'Tennis', '#48C9B0'),
  ('cooking', 'Cooking', '#F5B041'),
  ('baking', 'Baking', '#F8C471'),
  ('languages', 'Languages', '#5DADE2'),
  ('public-speaking', 'Public speaking', '#85929E'),
  ('writing', 'Writing', '#AAB7B8'),
  ('design', 'Design', '#EC7063'),
  ('ui-ux', 'UI/UX', '#5DADE2'),
  ('3d-modeling', '3D modeling', '#5499C7'),
  ('animation', 'Animation', '#F4D03F'),
  ('video-editing', 'Video editing', '#A569BD'),
  ('woodworking', 'Woodworking', '#A0522D'),
  ('electronics', 'Electronics', '#2E86C1'),
  ('sewing', 'Sewing', '#D98880'),
  ('makeup', 'Makeup', '#F1948A'),
  ('hair', 'Hair', '#BB8FCE')
on conflict (slug) do update
set
  name = excluded.name,
  color = excluded.color;
