import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl';
  showText?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = '', size = 'md', showText = true }) => {
  const sizeMap = {
    sm: { height: 32, width: 120 },
    md: { height: 48, width: 180 },
    lg: { height: 64, width: 240 },
    xl: { height: 80, width: 300 },
    xxl: { height: 96, width: 360 }
  };

  const { height, width } = sizeMap[size];
  
  // Using the correct Deetz logo from the provided URL
  const logoUrl = 'https://d64gsuwffb70l.cloudfront.net/6849d05664f8b91449e7efa4_1751410997887_29e99196.png';

  return (
    <div className={`flex items-center ${className}`}>
      <img 
        src={logoUrl}
        alt="Deetz - Plan it. Share it. Track it."
        style={{ height: `${height}px`, width: 'auto' }}
        className="object-contain"
        onError={(e) => {
          // Fallback if image fails to load
          const target = e.target as HTMLImageElement;
          target.style.display = 'none';
          const fallback = document.createElement('div');
          fallback.innerHTML = 'DEETZ';
          fallback.className = 'text-2xl font-bold text-blue-600';
          target.parentNode?.appendChild(fallback);
        }}
      />
    </div>
  );
};

export { Logo };
export default Logo;