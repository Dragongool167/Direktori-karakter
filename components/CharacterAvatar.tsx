'use client';

import { useEffect, useState } from 'react';
import Lottie from 'lottie-react';

interface Props {
  url?: string;
  type?: string;
  name: string;
  isClicked: boolean;
  primaryColor: string;
}

export default function CharacterAvatar({ url, type, name, isClicked, primaryColor }: Props) {
  const [lottieData, setLottieData] = useState<any>(null);

  useEffect(() => {
    if (url && (type === 'lottie' || url.endsWith('.json'))) {
      fetch(url)
        .then((res) => res.json())
        .then((data) => setLottieData(data))
        .catch(() => setLottieData(null));
    }
  }, [url, type]);

  if (lottieData) {
    return (
      <div className={`w-24 h-24 mx-auto transition-transform ${isClicked ? 'animate-character-click' : ''}`}>
        <Lottie animationData={lottieData} loop={true} />
      </div>
    );
  }

  if (url) {
    return (
      <div className={`w-24 h-24 mx-auto rounded-full overflow-hidden flex items-center justify-center ${isClicked ? 'animate-character-click' : ''}`}>
        <img src={url} alt={name} className="w-full h-full object-contain" />
      </div>
    );
  }

  return (
    <div
      style={{ backgroundColor: `${primaryColor}20`, borderColor: primaryColor }}
      className={`w-24 h-24 mx-auto rounded-full border-2 flex items-center justify-center select-none transition-transform ${
        isClicked ? 'animate-character-click' : ''
      }`}
    >
      <svg viewBox="0 0 100 100" className="w-16 h-16">
        <circle cx="50" cy="52" r="34" fill={primaryColor} />
        {isClicked ? (
          <>
            <path d="M34 45 Q40 38 46 45" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M54 45 Q60 38 66 45" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M38 60 Q50 74 62 60 Z" fill="#fff" />
          </>
        ) : (
          <>
            <circle cx="40" cy="46" r="4.5" fill="#fff" />
            <circle cx="60" cy="46" r="4.5" fill="#fff" />
            <path d="M41 60 Q50 67 59 60" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}
