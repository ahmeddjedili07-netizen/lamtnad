import React, { useState } from 'react';

interface AvatarProps {
  src?: string;
  alt: string;
  initials?: string;
  hue?: string;
  sizeClass?: string;
  ringClass?: string;
  className?: string;
}

export const AvatarCircle: React.FC<AvatarProps> = ({
  src,
  alt,
  initials = 'T',
  hue = 'from-purple-600 to-indigo-950',
  sizeClass = 'w-12 h-12',
  ringClass = 'border border-white/40',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-gradient-to-br ${hue} ${sizeClass} ${ringClass} ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      ) : (
        <span className="font-bold text-white select-none text-sm sm:text-base">{initials}</span>
      )}
    </div>
  );
};

export const RoyalImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}> = ({ src, alt, className = '', fallbackClassName = 'bg-gradient-to-br from-[#3B0A10] via-[#1A0826] to-[#0B0614]' }) => {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div className={`${className} ${fallbackClassName}`} aria-label={alt} />;
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
