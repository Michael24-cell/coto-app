-- Migration 002: Global exercise library seed
-- Global exercises have trainer_id = null (visible to all trainers)
-- Guard: skips seeding entirely if any global exercises already exist,
-- preventing duplicate rows if this SQL is run more than once.

do $$
begin
  if not exists (
    select 1 from public.exercises
    where trainer_id is null
    limit 1
  ) then

    insert into public.exercises (name, category, equipment_needed, default_cue, modification_notes, trainer_id) values

    -- WARM-UP
    ('Treadmill Walk', 'Warm-up', 'Treadmill', 'Easy conversational pace — we are just waking up the body, not training yet.', 'Reduce incline to 0% if balance is a concern. Hold rails lightly if needed.', null),
    ('Stationary Bike', 'Warm-up', 'Stationary bike', 'Low resistance, smooth pedaling. Focus on loosening the hips and getting the blood moving.', 'Adjust seat height so knee has a slight bend at the bottom of the pedal stroke.', null),
    ('Arm Circles', 'Warm-up', 'None', 'Small circles first, then gradually wider. Feel the shoulder joint loosening up.', 'If any shoulder discomfort, keep circles small and below shoulder height.', null),
    ('Hip Circles', 'Warm-up', 'None', 'Hands on hips, draw big slow circles. This is about mobility, not speed.', 'Hold a wall or chair for balance support if needed.', null),
    ('Seated March', 'Warm-up', 'Chair', 'Sit tall, alternate lifting knees. Engage the core gently — think about sitting up straight throughout.', 'Good starting point for clients with balance concerns.', null),
    ('Standing Hip Hinge', 'Warm-up', 'None', 'Hinge at the hips, not the waist. Feel the hamstrings engage as you push your hips back.', 'Use a wall behind you to guide the movement if needed.', null),

    -- LOWER BODY
    ('Leg Press', 'Lower body', 'Leg press machine', 'Push through the whole foot — heel and toes both in contact with the platform. Control the return.', 'Adjust foot position higher on the platform to reduce knee stress. Never lock the knees at the top.', null),
    ('Seated Leg Extension', 'Lower body', 'Leg extension machine', 'Slow and controlled on the way down — the lowering phase is where the work happens.', 'Reduce range of motion if knee discomfort. Stop short of full extension if needed.', null),
    ('Seated Leg Curl', 'Lower body', 'Leg curl machine', 'Curl all the way and hold briefly at the bottom. Feel the hamstring working.', 'Avoid if recent hamstring injury. Reduce weight significantly if this is new.', null),
    ('Goblet Squat', 'Lower body', 'Dumbbell or kettlebell', 'Hold the weight at chest height, sit back and down as if finding a chair behind you. Keep chest tall.', 'Use a chair as a target to sit to — touch and return. Reduces depth concerns.', null),
    ('Box Step-Up', 'Lower body', 'Step or low box', 'Place the whole foot on the box, drive through the heel to stand. Do not push off the back foot.', 'Use a lower step. Hold a rail or wall for balance support.', null),
    ('Standing Hip Abduction', 'Lower body', 'Cable machine or band', 'Slow controlled movement out and back. Hold a surface for balance — this is not a speed exercise.', 'Use a band around the ankles instead of cable if preferred. Reduce range if hip discomfort.', null),
    ('Seated Hip Abduction', 'Lower body', 'Hip abduction machine', 'Full range, slow return. Good for hip stability and glute activation without balance demands.', 'Adjust pad width to comfortable range. No need to push to maximum width.', null),
    ('Calf Raise', 'Lower body', 'Step or flat floor', 'Rise slowly, hold at the top for one count, lower with control. Balance and ankle strength together.', 'Hold a wall or rail for balance. Start on flat floor before progressing to a step.', null),
    ('Sit to Stand', 'Lower body', 'Chair', 'Scoot forward to the edge of the seat, feet hip-width, lean forward slightly and stand. Resist the urge to push off the arms.', 'A critical functional movement. Adjust chair height to make it easier or harder.', null),

    -- UPPER BODY — PUSH
    ('Chest Press Machine', 'Upper body push', 'Chest press machine', 'Drive forward smoothly — no jerking. Keep the lower back gently in contact with the pad throughout.', 'Preferred over bench press for clients with shoulder concerns. Adjust seat height so handles are at mid-chest.', null),
    ('Shoulder Press Machine', 'Upper body push', 'Shoulder press machine', 'Press up and slightly forward — not straight up. Stop before arms are fully locked.', 'Avoid for clients with rotator cuff issues unless cleared. Reduce weight and range significantly if returning from shoulder issue.', null),
    ('Dumbbell Lateral Raise', 'Upper body push', 'Dumbbells', 'Lead with the elbows, not the hands. Stop at shoulder height — no higher needed.', 'Very light weight to start. Avoid above shoulder height for clients with impingement.', null),
    ('Incline Dumbbell Press', 'Upper body push', 'Dumbbells and adjustable bench', 'Controlled descent to chest, press up and together. Elbows at about 45 degrees — not flared wide.', 'Adjust incline lower if shoulder discomfort. Start with lighter weight than expected.', null),
    ('Push-Up (Wall)', 'Upper body push', 'Wall', 'Stand an arms length from the wall, lean forward and push back. Excellent entry point for upper body push strength.', 'Progress to incline push-up on a bench when this becomes easy.', null),

    -- UPPER BODY — PULL
    ('Seated Row Machine', 'Upper body pull', 'Row machine', 'Pull the handles to your lower ribs, squeeze the shoulder blades together, then slow controlled return.', 'One of the best exercises for posture and upper back strength. Prioritize for most clients.', null),
    ('Lat Pulldown', 'Upper body pull', 'Cable machine', 'Pull to upper chest, not behind the neck. Lean back very slightly — not dramatically.', 'Avoid behind-the-neck variation entirely. Reduce weight if client is pulling with momentum.', null),
    ('Dumbbell Row', 'Upper body pull', 'Dumbbell and bench', 'Support the same-side hand on the bench. Pull the elbow up and back — imagine tucking your elbow into your back pocket.', 'A sturdy chair works as well as a bench. Lighter weight than expected for new clients.', null),
    ('Face Pull', 'Upper body pull', 'Cable machine with rope', 'Pull toward your face, elbows high, thumbs toward your ears at the end. Excellent for rotator cuff health.', 'Reduce weight significantly — this is a corrective exercise, not a strength exercise.', null),
    ('Reverse Fly Machine', 'Upper body pull', 'Reverse fly machine', 'Open the arms slowly and with control. Squeeze the shoulder blades at the back position and hold briefly.', 'Very important for posture. Light weight, focus on feel over weight.', null),
    ('Bicep Curl Machine', 'Upper body pull', 'Bicep curl machine', 'Full range, slow on the way down. Keep elbows against the pad throughout.', 'Machine version removes balance and stabilization demands — good starting point.', null),
    ('Dumbbell Bicep Curl', 'Upper body pull', 'Dumbbells', 'Curl one or both arms, keep the elbow still. Lower slowly — count three seconds on the way down.', 'Seated version on a bench reduces fatigue and balance demands.', null),

    -- CORE
    ('Dead Bug', 'Core', 'Mat', 'Lie on your back, arms up, knees at 90 degrees. Lower opposite arm and leg slowly toward the floor without arching the lower back.', 'Keep the lower back pressed gently into the mat throughout. Reduce range of motion if back arches.', null),
    ('Bird Dog', 'Core', 'Mat', 'On hands and knees, extend opposite arm and leg. Hold for two counts, return with control. Spine stays neutral — not arching.', 'Place a foam roller or water bottle on the back — if it falls, you are rotating too much.', null),
    ('Seated Core Twist', 'Core', 'Chair or bench', 'Sit tall, arms crossed or holding a light weight. Rotate from the torso — not just the arms.', 'Good option when floor exercises are not appropriate. Keep hips still.', null),
    ('Plank (Modified)', 'Core', 'Mat', 'Knees down, forearms on the mat. Hold a straight line from knees to shoulders. Breathe normally.', 'Progress to full plank when this is comfortable for 30 seconds.', null),
    ('Standing Pallof Press', 'Core', 'Cable machine or band', 'Hold the handle at chest height and press straight out, resist the rotation. Hold for two counts, return.', 'The resistance is trying to pull you sideways — your job is to resist it. Very functional core training.', null),

    -- BALANCE AND STABILITY
    ('Single Leg Balance', 'Balance', 'None', 'Stand on one foot, find a fixed point to look at. Hold as long as comfortable, switch sides.', 'Stand near a wall or chair for safety. Progress by closing eyes only when very stable.', null),
    ('Tandem Stance', 'Balance', 'None', 'Place one foot directly in front of the other, heel to toe. Hold tall, look forward.', 'Hold a chair or wall initially. This is more demanding than it looks.', null),
    ('Step Over', 'Balance', 'Cones or markers', 'Step slowly over each marker with deliberate control. Focus on the standing leg stability.', 'Reduce height of markers. Hold a rail if needed.', null),
    ('Balance Board', 'Balance', 'Balance board or BOSU', 'Start by simply standing and finding your center. Progress to gentle weight shifts.', 'Always spot this exercise closely. Start with the flat side of BOSU up.', null),
    ('Heel to Toe Walk', 'Balance', 'None', 'Walk in a straight line placing heel directly in front of toe. Arms out for balance.', 'Walk alongside a wall so client can touch it for reassurance. Slow and deliberate.', null),

    -- FLEXIBILITY AND MOBILITY
    ('Hip Flexor Stretch', 'Flexibility', 'Mat or chair', 'Half-kneeling position, gently shift weight forward until stretch felt in front of back hip. Hold.', 'Use a chair to hold for balance. Pad the knee with a mat.', null),
    ('Seated Hamstring Stretch', 'Flexibility', 'Chair', 'Sit tall, extend one leg, flex foot, hinge forward from hips until stretch felt.', 'Do not round the back to reach further — keep spine tall and hinge from hips.', null),
    ('Chest Opener', 'Flexibility', 'Doorway or wall', 'Place forearm on doorframe, step through until stretch felt across chest and front shoulder.', 'Adjust arm height to where stretch is felt most. Avoid if recent shoulder surgery.', null),
    ('Thoracic Rotation', 'Flexibility', 'Chair', 'Sit tall, cross arms over chest, rotate side to side from the mid-back. Hips stay facing forward.', 'Important for golf, tennis, and daily rotation movements. Gentle range only.', null),
    ('Calf Stretch', 'Flexibility', 'Wall', 'Place hands on wall, step one foot back, press heel into floor. Feel the stretch in the calf.', 'Hold 20–30 seconds each side. Important for ankle mobility and fall prevention.', null),

    -- COOLDOWN
    ('Slow Treadmill Walk', 'Cooldown', 'Treadmill', 'Very easy pace, just bringing the heart rate down gradually.', 'Can be done on the floor if no treadmill available.', null),
    ('Seated Deep Breathing', 'Cooldown', 'Chair', 'Sit comfortably, breathe in slowly for 4 counts, out for 6. Let the body begin to settle.', 'A great way to close every session — signals to the nervous system that work is done.', null),
    ('Full Body Stretch Sequence', 'Cooldown', 'Mat or chair', 'Move through a gentle sequence of the major muscle groups worked today.', 'Tailor to what was trained. Hold each stretch 20–30 seconds without bouncing.', null);

  end if;
end $$;
