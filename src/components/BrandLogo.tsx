type BrandLogoProps = {
  className?: string
}

export default function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <div className={`bg-emerald-600 rounded-2xl px-4 py-3 shadow-lg transition-all duration-300 inline-block ${className}`}>
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative flex-shrink-0">
          <svg className="w-8 h-8 text-white relative z-10" fill="currentColor" viewBox="0 0 24 24">
            <path d="M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z"/>
          </svg>
          <div className="absolute inset-0 w-8 h-8 bg-emerald-300 rounded-full blur-md opacity-40" />
        </div>

        <div className="text-left min-w-0">
          <h3 className="text-xl font-black text-white tracking-tight leading-none">
            KOLLI HILLS
          </h3>
          <p className="text-[10px] text-white/90 font-semibold tracking-[0.3em] uppercase leading-none mt-1">
            PRODUCE
          </p>
        </div>

        <div className="h-10 w-px bg-white/30 mx-2" />

        <div className="flex items-center gap-1.5">
          <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
          <span className="text-[11px] text-white font-bold uppercase tracking-wide leading-none">ORGANIC</span>
        </div>
      </div>
    </div>
  )
}
