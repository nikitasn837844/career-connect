import { Link } from 'react-router-dom';

export default function BrandLogo({ size = 'default' }) {
  const isLarge = size === 'large';

  return (
    <Link to="/" className="flex items-center gap-2.5 group">
      {/* Icon: Cap with 3 Community Figures */}
      <div className={`relative ${isLarge ? 'w-11 h-11' : 'w-9 h-9'} rounded-xl bg-gradient-to-tr from-blue-600 via-sky-500 to-orange-500 flex items-center justify-center text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={isLarge ? 'w-6 h-6' : 'w-5 h-5'}>
          <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
          <path d="M6 12v5c3 3 9 3 12 0v-5" />
        </svg>
      </div>

      {/* Brand Text */}
      <div className="flex flex-col leading-tight">
        <span className={`${isLarge ? 'text-2xl' : 'text-xl'} font-extrabold tracking-tight`}>
          <span className="text-slate-900">Career </span>
          <span className="text-orange-600">Connect</span>
        </span>
      </div>
    </Link>
  );
}

