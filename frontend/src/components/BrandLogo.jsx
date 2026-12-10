
import { Link } from 'react-router-dom';

function BrandLogo({ light = false, compact = false }) {
  return (
    <Link
      to="/"
      className="flex w-fit shrink-0 items-center gap-2.5"
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 font-extrabold text-white shadow-sm ${
          compact ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm'
        }`}
      >
        FH
      </span>

      <span
        className={`font-bold tracking-tight ${
          compact ? 'text-lg' : 'text-xl'
        } ${
          light
            ? 'text-white'
            : 'text-slate-900 dark:text-white'
        }`}
      >
        Freelance
        <span
          className={
            light
              ? 'text-blue-400'
              : 'text-blue-600 dark:text-blue-400'
          }
        >
          Hub
        </span>
      </span>
    </Link>
  );
}

export default BrandLogo;
