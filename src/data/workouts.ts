// src/data/workouts.ts
// Mock workout data - will be replaced with Firestore collections

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string; // e.g., "12" or "30s" for timed
  restSeconds: number;
  muscleGroup: string;
  instructions: string;
  icon: string;
}

export interface Workout {
  id: string;
  title: string;
  category: string;
  duration: number; // minutes
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  calories: number;
  exercises: Exercise[];
  icon: string;
  gradient: [string, string];
  description: string;
}

export interface WorkoutHistory {
  id: string;
  workoutId: string;
  title: string;
  category: string;
  date: string;
  duration: number;
  calories: number;
  exercisesCompleted: number;
  totalExercises: number;
  icon: string;
  isFavorite: boolean;
}

// Exercise database
export const EXERCISES: Record<string, Exercise[]> = {
  hiit: [
    { id: 'e1', name: 'Jumping Jacks', sets: 3, reps: '30s', restSeconds: 15, muscleGroup: 'Full Body', instructions: 'Stand with feet together, arms at sides. Jump feet apart while raising arms overhead. Jump back to starting position.', icon: '🏃' },
    { id: 'e2', name: 'Burpees', sets: 3, reps: '10', restSeconds: 30, muscleGroup: 'Full Body', instructions: 'Start standing, drop into a squat with hands on ground, kick feet back into plank, do a push-up, jump feet forward and explode upward.', icon: '💪' },
    { id: 'e3', name: 'Mountain Climbers', sets: 3, reps: '30s', restSeconds: 15, muscleGroup: 'Core', instructions: 'Start in plank position. Alternately drive knees toward chest as fast as possible while maintaining plank form.', icon: '🧗' },
    { id: 'e4', name: 'High Knees', sets: 3, reps: '30s', restSeconds: 15, muscleGroup: 'Cardio', instructions: 'Run in place, bringing knees up to hip level with each step. Pump arms for momentum.', icon: '🦵' },
    { id: 'e5', name: 'Squat Jumps', sets: 3, reps: '12', restSeconds: 20, muscleGroup: 'Legs', instructions: 'Lower into a squat, then explode upward jumping as high as possible. Land softly back into squat position.', icon: '🏋️' },
    { id: 'e6', name: 'Push-ups', sets: 3, reps: '15', restSeconds: 20, muscleGroup: 'Chest', instructions: 'Start in plank position with hands shoulder-width apart. Lower chest to ground, then push back up maintaining a straight line.', icon: '💪' },
    { id: 'e7', name: 'Plank Hold', sets: 3, reps: '45s', restSeconds: 15, muscleGroup: 'Core', instructions: 'Hold a forearm plank position with body in a straight line from head to heels. Engage core throughout.', icon: '🧘' },
    { id: 'e8', name: 'Box Jumps', sets: 3, reps: '10', restSeconds: 30, muscleGroup: 'Legs', instructions: 'Stand facing a box or elevated surface. Jump with both feet onto the box, landing softly. Step back down and repeat.', icon: '📦' },
    { id: 'e9', name: 'Bicycle Crunches', sets: 3, reps: '20', restSeconds: 15, muscleGroup: 'Core', instructions: 'Lie on back with hands behind head. Alternately bring elbow to opposite knee while extending the other leg.', icon: '🚴' },
    { id: 'e10', name: 'Lateral Lunges', sets: 3, reps: '12', restSeconds: 20, muscleGroup: 'Legs', instructions: 'Step wide to one side, bending that knee while keeping the other leg straight. Push off and return to center. Alternate sides.', icon: '🏃' },
    { id: 'e11', name: 'Tricep Dips', sets: 3, reps: '12', restSeconds: 20, muscleGroup: 'Arms', instructions: 'Place hands on a bench behind you. Lower body by bending elbows to 90 degrees, then push back up.', icon: '💪' },
    { id: 'e12', name: 'Cool Down Stretch', sets: 1, reps: '60s', restSeconds: 0, muscleGroup: 'Full Body', instructions: 'Gently stretch all major muscle groups. Hold each stretch for 15-20 seconds. Focus on deep breathing.', icon: '🧘' },
  ],
  boxing: [
    { id: 'b1', name: 'Shadow Boxing', sets: 3, reps: '60s', restSeconds: 30, muscleGroup: 'Full Body', instructions: 'Practice jab, cross, hook combinations in front of a mirror. Stay light on your feet.', icon: '🥊' },
    { id: 'b2', name: 'Jab-Cross Combo', sets: 4, reps: '20', restSeconds: 20, muscleGroup: 'Arms', instructions: 'Quick jab with lead hand followed by a strong cross with rear hand. Rotate hips for power.', icon: '🥊' },
    { id: 'b3', name: 'Hook Punches', sets: 3, reps: '15', restSeconds: 20, muscleGroup: 'Arms', instructions: 'Keep elbow at 90 degrees and rotate entire body to throw a hook. Alternate sides.', icon: '🥊' },
    { id: 'b4', name: 'Uppercuts', sets: 3, reps: '15', restSeconds: 20, muscleGroup: 'Arms', instructions: 'Drop your hand slightly and drive upward with your legs and hips. Keep your chin tucked.', icon: '🥊' },
    { id: 'b5', name: 'Speed Bag Simulation', sets: 3, reps: '45s', restSeconds: 15, muscleGroup: 'Shoulders', instructions: 'Make small circular motions with fists at face level, alternating hands rapidly.', icon: '🥊' },
    { id: 'b6', name: 'Bob and Weave', sets: 3, reps: '30s', restSeconds: 15, muscleGroup: 'Legs', instructions: 'Bend at the knees, moving head side to side in a U-shape as if dodging punches.', icon: '🥊' },
    { id: 'b7', name: 'Core Rotations', sets: 3, reps: '20', restSeconds: 15, muscleGroup: 'Core', instructions: 'Stand with feet shoulder-width apart, rotate torso side to side with controlled movement.', icon: '🧘' },
    { id: 'b8', name: 'Boxer Shuffle', sets: 3, reps: '45s', restSeconds: 15, muscleGroup: 'Cardio', instructions: 'Stay on the balls of your feet, shuffling quickly side to side like a boxer in the ring.', icon: '🏃' },
  ],
  running: [
    { id: 'r1', name: 'Warm-up Walk', sets: 1, reps: '5min', restSeconds: 0, muscleGroup: 'Cardio', instructions: 'Start with a brisk 5-minute walk to warm up your muscles and gradually increase heart rate.', icon: '🚶' },
    { id: 'r2', name: 'Easy Jog', sets: 1, reps: '10min', restSeconds: 0, muscleGroup: 'Cardio', instructions: 'Maintain a comfortable pace where you can hold a conversation. Focus on steady breathing.', icon: '🏃' },
    { id: 'r3', name: 'Interval Sprint', sets: 6, reps: '30s', restSeconds: 60, muscleGroup: 'Cardio', instructions: 'Sprint at 85-90% effort for 30 seconds, then jog or walk for 60 seconds recovery.', icon: '⚡' },
    { id: 'r4', name: 'Hill Run', sets: 4, reps: '45s', restSeconds: 90, muscleGroup: 'Legs', instructions: 'Find an incline and run up at strong effort. Walk back down for recovery. Lean slightly forward.', icon: '⛰️' },
    { id: 'r5', name: 'Tempo Run', sets: 1, reps: '10min', restSeconds: 0, muscleGroup: 'Cardio', instructions: 'Run at a comfortably hard pace - about 80% effort. You should only be able to speak in short phrases.', icon: '🏃' },
    { id: 'r6', name: 'Cool Down Jog', sets: 1, reps: '5min', restSeconds: 0, muscleGroup: 'Cardio', instructions: 'Slow to an easy jog to gradually bring your heart rate down. Finish with a walk.', icon: '🚶' },
  ],
  yoga: [
    { id: 'y1', name: 'Sun Salutation', sets: 3, reps: '1', restSeconds: 10, muscleGroup: 'Full Body', instructions: 'Flow through mountain pose, forward fold, halfway lift, plank, chaturanga, upward dog, downward dog.', icon: '🌅' },
    { id: 'y2', name: 'Warrior I', sets: 2, reps: '30s', restSeconds: 10, muscleGroup: 'Legs', instructions: 'Step one foot back, bend front knee to 90 degrees, raise arms overhead. Hold and breathe.', icon: '🧘' },
    { id: 'y3', name: 'Warrior II', sets: 2, reps: '30s', restSeconds: 10, muscleGroup: 'Legs', instructions: 'From Warrior I, open hips and arms to the side. Gaze over front hand. Keep front knee over ankle.', icon: '🧘' },
    { id: 'y4', name: 'Tree Pose', sets: 2, reps: '30s', restSeconds: 10, muscleGroup: 'Balance', instructions: 'Stand on one leg, place other foot on inner thigh or calf (not knee). Hands at heart or overhead.', icon: '🌳' },
    { id: 'y5', name: 'Downward Dog', sets: 2, reps: '45s', restSeconds: 10, muscleGroup: 'Full Body', instructions: 'Form an inverted V shape. Press hands and feet into the ground. Pedal feet to stretch calves.', icon: '🐕' },
    { id: 'y6', name: 'Child\'s Pose', sets: 2, reps: '45s', restSeconds: 10, muscleGroup: 'Back', instructions: 'Kneel on floor, sit back on heels, stretch arms forward on the ground. Rest forehead on mat.', icon: '🧘' },
    { id: 'y7', name: 'Savasana', sets: 1, reps: '3min', restSeconds: 0, muscleGroup: 'Recovery', instructions: 'Lie flat on your back, arms at sides, palms up. Close eyes and focus on deep, slow breathing.', icon: '😌' },
  ],
  cycling: [
    { id: 'c1', name: 'Easy Warm-up', sets: 1, reps: '5min', restSeconds: 0, muscleGroup: 'Cardio', instructions: 'Pedal at a comfortable pace with low resistance. Focus on smooth, circular pedal strokes.', icon: '🚴' },
    { id: 'c2', name: 'Seated Climb', sets: 4, reps: '3min', restSeconds: 60, muscleGroup: 'Legs', instructions: 'Increase resistance. Stay seated and maintain a steady cadence of 60-70 RPM.', icon: '⛰️' },
    { id: 'c3', name: 'Standing Sprint', sets: 6, reps: '30s', restSeconds: 45, muscleGroup: 'Legs', instructions: 'Stand up out of the saddle and pedal as fast as possible with moderate resistance.', icon: '⚡' },
    { id: 'c4', name: 'Flat Road Cruise', sets: 1, reps: '10min', restSeconds: 0, muscleGroup: 'Cardio', instructions: 'Moderate resistance, maintain 80-90 RPM. This is your steady-state zone.', icon: '🚴' },
    { id: 'c5', name: 'Interval Hills', sets: 5, reps: '60s', restSeconds: 60, muscleGroup: 'Legs', instructions: 'Alternate between high resistance climbing and low resistance recovery every 60 seconds.', icon: '📈' },
    { id: 'c6', name: 'Cool Down Spin', sets: 1, reps: '5min', restSeconds: 0, muscleGroup: 'Cardio', instructions: 'Reduce resistance to minimal. Easy pedaling to bring heart rate down gradually.', icon: '🚴' },
  ],
  swimming: [
    { id: 's1', name: 'Freestyle Warm-up', sets: 1, reps: '200m', restSeconds: 30, muscleGroup: 'Full Body', instructions: 'Easy freestyle swimming to warm up. Focus on long, relaxed strokes and rhythmic breathing.', icon: '🏊' },
    { id: 's2', name: 'Kick Drills', sets: 4, reps: '50m', restSeconds: 20, muscleGroup: 'Legs', instructions: 'Using a kickboard, perform flutter kicks focusing on small, fast movements from the hips.', icon: '🦵' },
    { id: 's3', name: 'Sprint Freestyle', sets: 6, reps: '25m', restSeconds: 30, muscleGroup: 'Full Body', instructions: 'All-out sprint freestyle. Focus on powerful strokes and fast turnover. Maximum effort.', icon: '⚡' },
    { id: 's4', name: 'Backstroke', sets: 4, reps: '50m', restSeconds: 20, muscleGroup: 'Back', instructions: 'Swim backstroke with smooth, alternating arm movements. Keep body streamlined and hips high.', icon: '🏊' },
    { id: 's5', name: 'Breaststroke', sets: 4, reps: '50m', restSeconds: 20, muscleGroup: 'Full Body', instructions: 'Glide between each stroke. Strong pull, breathe, kick, glide. Maintain streamlined position.', icon: '🏊' },
    { id: 's6', name: 'Cool Down', sets: 1, reps: '100m', restSeconds: 0, muscleGroup: 'Full Body', instructions: 'Easy backstroke or freestyle to cool down. Focus on relaxation and controlled breathing.', icon: '🏊' },
  ],
};

// Predefined workouts
export const WORKOUTS: Workout[] = [
  {
    id: 'w1',
    title: 'HIIT Training',
    category: 'HIIT',
    duration: 30,
    level: 'Intermediate',
    calories: 350,
    exercises: EXERCISES.hiit,
    icon: '🔥',
    gradient: ['#FF6B6B', '#FF4D4D'],
    description: 'High-intensity interval training to burn maximum calories and improve cardiovascular fitness.',
  },
  {
    id: 'w2',
    title: 'Boxing Blast',
    category: 'Boxing',
    duration: 35,
    level: 'Intermediate',
    calories: 400,
    exercises: EXERCISES.boxing,
    icon: '🥊',
    gradient: ['#F59E0B', '#D97706'],
    description: 'Powerful boxing combinations to build strength, speed, and endurance.',
  },
  {
    id: 'w3',
    title: 'Morning Run',
    category: 'Running',
    duration: 40,
    level: 'Beginner',
    calories: 320,
    exercises: EXERCISES.running,
    icon: '🏃',
    gradient: ['#10B981', '#059669'],
    description: 'A balanced running session with intervals to build endurance and speed.',
  },
  {
    id: 'w4',
    title: 'Yoga Flow',
    category: 'Yoga',
    duration: 45,
    level: 'Beginner',
    calories: 180,
    exercises: EXERCISES.yoga,
    icon: '🧘',
    gradient: ['#8B5CF6', '#7C3AED'],
    description: 'Flowing yoga sequence to improve flexibility, balance, and mindfulness.',
  },
  {
    id: 'w5',
    title: 'Cycling Power',
    category: 'Cycling',
    duration: 40,
    level: 'Advanced',
    calories: 450,
    exercises: EXERCISES.cycling,
    icon: '🚴',
    gradient: ['#3B82F6', '#2563EB'],
    description: 'Intense cycling session mixing climbs, sprints, and steady-state rides.',
  },
  {
    id: 'w6',
    title: 'Swim & Tone',
    category: 'Swimming',
    duration: 35,
    level: 'Intermediate',
    calories: 380,
    exercises: EXERCISES.swimming,
    icon: '🏊',
    gradient: ['#06B6D4', '#0891B2'],
    description: 'Full-body swimming workout combining multiple strokes and drills.',
  },
];

// Mock workout history
export const WORKOUT_HISTORY: WorkoutHistory[] = [
  { id: 'h1', workoutId: 'w1', title: 'HIIT Training', category: 'HIIT', date: new Date().toISOString(), duration: 28, calories: 340, exercisesCompleted: 12, totalExercises: 12, icon: '🔥', isFavorite: true },
  { id: 'h2', workoutId: 'w5', title: 'Cycling Power', category: 'Cycling', date: new Date(Date.now() - 86400000).toISOString(), duration: 45, calories: 420, exercisesCompleted: 6, totalExercises: 6, icon: '🚴', isFavorite: false },
  { id: 'h3', workoutId: 'w3', title: 'Morning Run', category: 'Running', date: new Date(Date.now() - 86400000 * 2).toISOString(), duration: 30, calories: 310, exercisesCompleted: 6, totalExercises: 6, icon: '🏃', isFavorite: true },
  { id: 'h4', workoutId: 'w2', title: 'Boxing Blast', category: 'Boxing', date: new Date(Date.now() - 86400000 * 3).toISOString(), duration: 40, calories: 480, exercisesCompleted: 8, totalExercises: 8, icon: '🥊', isFavorite: false },
  { id: 'h5', workoutId: 'w4', title: 'Yoga Flow', category: 'Yoga', date: new Date(Date.now() - 86400000 * 4).toISOString(), duration: 42, calories: 175, exercisesCompleted: 7, totalExercises: 7, icon: '🧘', isFavorite: true },
  { id: 'h6', workoutId: 'w1', title: 'HIIT Training', category: 'HIIT', date: new Date(Date.now() - 86400000 * 5).toISOString(), duration: 30, calories: 355, exercisesCompleted: 12, totalExercises: 12, icon: '🔥', isFavorite: false },
  { id: 'h7', workoutId: 'w6', title: 'Swim & Tone', category: 'Swimming', date: new Date(Date.now() - 86400000 * 6).toISOString(), duration: 35, calories: 370, exercisesCompleted: 6, totalExercises: 6, icon: '🏊', isFavorite: false },
];
