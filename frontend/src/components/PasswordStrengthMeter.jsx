const LEVELS = [
  { label: 'Very weak', color: 'bg-alert-500' },
  { label: 'Weak', color: 'bg-alert-500' },
  { label: 'Fair', color: 'bg-clay-500' },
  { label: 'Good', color: 'bg-sensor-500' },
  { label: 'Strong', color: 'bg-chloro-500' },
];

function getScore(pw = '') {
  if (!pw) return 0;
  let s = 1;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

export default function PasswordStrengthMeter({ password }) {
  if (!password) return null;
  const score = getScore(password);
  const { label, color } = LEVELS[score];

  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i < score ? color : 'bg-black/10 dark:bg-white/10'}`} />
        ))}
      </div>
      <p className="text-xs text-loam-700/50 dark:text-parchment-200/40 mt-1.5">
        Password strength: <span className="font-medium">{label}</span>
      </p>
    </div>
  );
}
