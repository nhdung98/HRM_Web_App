import { readFileSync, writeFileSync } from 'fs';

const timetable    = JSON.parse(readFileSync('./data/timetable.json', 'utf8'));
const shifts       = JSON.parse(readFileSync('./data/shiftSettings.json', 'utf8'));
const attendance   = JSON.parse(readFileSync('./data/attendance.json', 'utf8'));

// Find which timetable IDs already have attendance
const coveredIds = new Set(attendance.map(a => a.timetableId));

// Build a shift lookup map
const shiftMap = Object.fromEntries(shifts.map(s => [String(s.id), s]));

// Helper: convert "HH:MM" <-> total minutes
const toMins = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

// Seeded random using a simple LCG for reproducibility
let seed = 42;
const rand = () => { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return Math.abs(seed) / 0x7fffffff; };
const randInt = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

// Clock-in/out variance profiles:
//   ~60% on-time: ± 0–8 min
//   ~25% slightly late / early leave: +9–18 min late or -9–18 min early
//   ~15% more late / significant early leave: +19–30 min late, -19–30 min early
const jitter = (baseMin, side) => {
  const r = rand();
  if (r < 0.60) return side === 'in'  ? baseMin + randInt(0, 8)   : baseMin - randInt(0, 8);
  if (r < 0.85) return side === 'in'  ? baseMin + randInt(9, 18)  : baseMin - randInt(9, 18);
               return side === 'in'  ? baseMin + randInt(19, 30) : baseMin - randInt(19, 30);
};

// Generate missing records
const newRecords = [];
const missing = timetable.filter(t => !coveredIds.has(t.id));

// Determine the next attendance ID number
const existingNums = attendance
  .map(a => parseInt(a.id.replace(/\D/g, ''), 10))
  .filter(n => !isNaN(n));
let nextNum = existingNums.length ? Math.max(...existingNums) + 1 : 1;

missing.forEach(tt => {
  const shift = shiftMap[String(tt.shiftId)];
  if (!shift) {
    console.warn(`No shift found for shiftId ${tt.shiftId}, skipping ${tt.id}`);
    return;
  }

  const shiftStartMin = toMins(shift.startTime);
  const shiftEndMin   = toMins(shift.endTime);

  const clockInMin  = Math.max(0, jitter(shiftStartMin, 'in'));
  const clockOutMin = Math.max(clockInMin + 60, jitter(shiftEndMin, 'out')); // at least 1h worked

  // Build ID: keep prefix from timetable id prefix or use generic "att_"
  const prefix = tt.id.startsWith('march_') ? 'march_att' :
                 tt.id.startsWith('seed_')  ? 'seed_att'  : 'att';
  const num = String(nextNum++).padStart(3, '0');

  newRecords.push({
    id: `${prefix}_${num}`,
    employeeId: tt.employeeId,
    timetableId: tt.id,
    date: tt.date,
    clockIn:  toTime(clockInMin),
    clockOut: toTime(clockOutMin),
  });
});

const merged = [...attendance, ...newRecords];
writeFileSync('./data/attendance.json', JSON.stringify(merged, null, 2), 'utf8');

console.log(`✅ Generated ${newRecords.length} new attendance records.`);
console.log(`📋 Total records now: ${merged.length}`);
console.log('\nSample generated:');
newRecords.slice(0, 5).forEach(r =>
  console.log(`  ${r.id} | emp ${r.employeeId} | ${r.date} | ${r.clockIn} – ${r.clockOut}`)
);
