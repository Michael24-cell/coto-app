-- Migration 003: Global workout template seed
-- Global templates have trainer_id = null (visible to all trainers)
-- Brief says "run as part of migration 002" but 002 is already applied to staging,
-- so this runs as migration 003. See docs/06 Increment 2 Step 2.
-- Guard: skips seeding entirely if any global templates already exist,
-- preventing duplicate rows if this SQL is run more than once.

do $$
begin
  if not exists (
    select 1 from public.workout_templates
    where trainer_id is null
    limit 1
  ) then

    insert into public.workout_templates (title, category, exercises, trainer_id) values

    (
      'Senior Strength and Balance',
      'strength',
      '[
        {"exercise_name":"Treadmill Walk","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":0},
        {"exercise_name":"Hip Circles","sets":1,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Leg Press","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Seated Row Machine","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Single Leg Balance","sets":3,"reps":null,"weight":null,"duration_sec":20,"default_cue":null,"order_index":4},
        {"exercise_name":"Sit to Stand","sets":3,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Chest Press Machine","sets":2,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Bird Dog","sets":2,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Seated Hamstring Stretch","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9}
      ]'::jsonb,
      null
    ),

    (
      'Upper Body Strength',
      'strength',
      '[
        {"exercise_name":"Arm Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":0},
        {"exercise_name":"Stationary Bike","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":1},
        {"exercise_name":"Chest Press Machine","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Seated Row Machine","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Lat Pulldown","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Dumbbell Lateral Raise","sets":2,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Face Pull","sets":3,"reps":15,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Bicep Curl Machine","sets":2,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Chest Opener","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9}
      ]'::jsonb,
      null
    ),

    (
      'Lower Body Strength',
      'strength',
      '[
        {"exercise_name":"Stationary Bike","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":0},
        {"exercise_name":"Standing Hip Hinge","sets":1,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Leg Press","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Seated Leg Curl","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Seated Hip Abduction","sets":3,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Calf Raise","sets":3,"reps":15,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Sit to Stand","sets":3,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Box Step-Up","sets":2,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Hip Flexor Stretch","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Seated Hamstring Stretch","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9},
        {"exercise_name":"Calf Stretch","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":10}
      ]'::jsonb,
      null
    ),

    (
      'Balance and Stability Focus',
      'balance',
      '[
        {"exercise_name":"Seated March","sets":1,"reps":null,"weight":null,"duration_sec":120,"default_cue":null,"order_index":0},
        {"exercise_name":"Hip Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Single Leg Balance","sets":4,"reps":null,"weight":null,"duration_sec":20,"default_cue":null,"order_index":2},
        {"exercise_name":"Tandem Stance","sets":3,"reps":null,"weight":null,"duration_sec":20,"default_cue":null,"order_index":3},
        {"exercise_name":"Heel to Toe Walk","sets":3,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Bird Dog","sets":3,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Dead Bug","sets":3,"reps":6,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Step Over","sets":3,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Full Body Stretch Sequence","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9}
      ]'::jsonb,
      null
    ),

    (
      'Full Body Beginner',
      'strength',
      '[
        {"exercise_name":"Treadmill Walk","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":0},
        {"exercise_name":"Arm Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Hip Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Leg Press","sets":2,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Chest Press Machine","sets":2,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Seated Row Machine","sets":2,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Sit to Stand","sets":2,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Single Leg Balance","sets":2,"reps":null,"weight":null,"duration_sec":15,"default_cue":null,"order_index":7},
        {"exercise_name":"Seated Core Twist","sets":2,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Full Body Stretch Sequence","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":10}
      ]'::jsonb,
      null
    ),

    (
      'Core Stability',
      'core',
      '[
        {"exercise_name":"Seated March","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":0},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Dead Bug","sets":3,"reps":6,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Bird Dog","sets":3,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Plank (Modified)","sets":3,"reps":null,"weight":null,"duration_sec":20,"default_cue":null,"order_index":4},
        {"exercise_name":"Standing Pallof Press","sets":3,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Seated Core Twist","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Thoracic Rotation","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8}
      ]'::jsonb,
      null
    ),

    (
      'Machine Circuit',
      'strength',
      '[
        {"exercise_name":"Stationary Bike","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":0},
        {"exercise_name":"Leg Press","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Chest Press Machine","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Seated Row Machine","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Seated Leg Extension","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Seated Leg Curl","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Reverse Fly Machine","sets":3,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Bicep Curl Machine","sets":2,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Full Body Stretch Sequence","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8}
      ]'::jsonb,
      null
    ),

    (
      'Mobility and Flexibility',
      'mobility',
      '[
        {"exercise_name":"Slow Treadmill Walk","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":0},
        {"exercise_name":"Arm Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Hip Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Thoracic Rotation","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Hip Flexor Stretch","sets":3,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":4},
        {"exercise_name":"Chest Opener","sets":3,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":5},
        {"exercise_name":"Seated Hamstring Stretch","sets":3,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":6},
        {"exercise_name":"Calf Stretch","sets":3,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":7},
        {"exercise_name":"Balance Board","sets":3,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":8},
        {"exercise_name":"Full Body Stretch Sequence","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":10}
      ]'::jsonb,
      null
    ),

    (
      'Posture and Corrective',
      'corrective',
      '[
        {"exercise_name":"Seated March","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":0},
        {"exercise_name":"Arm Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Face Pull","sets":3,"reps":15,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Reverse Fly Machine","sets":3,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Seated Row Machine","sets":3,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Bird Dog","sets":3,"reps":8,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Chest Opener","sets":3,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":6},
        {"exercise_name":"Thoracic Rotation","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Chest Opener","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9}
      ]'::jsonb,
      null
    ),

    (
      'Light Day / Active Recovery',
      'recovery',
      '[
        {"exercise_name":"Slow Treadmill Walk","sets":1,"reps":null,"weight":null,"duration_sec":600,"default_cue":null,"order_index":0},
        {"exercise_name":"Hip Circles","sets":2,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Tandem Stance","sets":3,"reps":null,"weight":null,"duration_sec":20,"default_cue":null,"order_index":2},
        {"exercise_name":"Calf Stretch","sets":2,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":3},
        {"exercise_name":"Seated Hamstring Stretch","sets":2,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":4},
        {"exercise_name":"Chest Opener","sets":2,"reps":null,"weight":null,"duration_sec":30,"default_cue":null,"order_index":5},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":6},
        {"exercise_name":"Full Body Stretch Sequence","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7}
      ]'::jsonb,
      null
    ),

    (
      'Dumbbell Focus',
      'strength',
      '[
        {"exercise_name":"Stationary Bike","sets":1,"reps":null,"weight":null,"duration_sec":300,"default_cue":null,"order_index":0},
        {"exercise_name":"Arm Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Goblet Squat","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Dumbbell Row","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Incline Dumbbell Press","sets":3,"reps":10,"weight":null,"duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Dumbbell Bicep Curl","sets":2,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Dumbbell Lateral Raise","sets":2,"reps":12,"weight":null,"duration_sec":null,"default_cue":null,"order_index":6},
        {"exercise_name":"Calf Raise","sets":3,"reps":15,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Full Body Stretch Sequence","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9}
      ]'::jsonb,
      null
    ),

    (
      'Return to Routine',
      'recovery',
      '[
        {"exercise_name":"Treadmill Walk","sets":1,"reps":null,"weight":null,"duration_sec":480,"default_cue":null,"order_index":0},
        {"exercise_name":"Arm Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":1},
        {"exercise_name":"Hip Circles","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":2},
        {"exercise_name":"Leg Press","sets":2,"reps":8,"weight":"light","duration_sec":null,"default_cue":null,"order_index":3},
        {"exercise_name":"Chest Press Machine","sets":2,"reps":8,"weight":"light","duration_sec":null,"default_cue":null,"order_index":4},
        {"exercise_name":"Seated Row Machine","sets":2,"reps":8,"weight":"light","duration_sec":null,"default_cue":null,"order_index":5},
        {"exercise_name":"Single Leg Balance","sets":2,"reps":null,"weight":null,"duration_sec":15,"default_cue":null,"order_index":6},
        {"exercise_name":"Sit to Stand","sets":2,"reps":6,"weight":null,"duration_sec":null,"default_cue":null,"order_index":7},
        {"exercise_name":"Seated Deep Breathing","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":8},
        {"exercise_name":"Full Body Stretch Sequence","sets":1,"reps":null,"weight":null,"duration_sec":null,"default_cue":null,"order_index":9}
      ]'::jsonb,
      null
    );

  end if;
end $$;
