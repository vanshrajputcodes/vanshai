import { useRef, useEffect, useState, forwardRef } from 'react';
import { gsap } from 'gsap';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
  ease?: string;
  splitType?: 'chars' | 'words';
  from?: { opacity?: number; y?: number; x?: number; scale?: number };
  to?: { opacity?: number; y?: number; x?: number; scale?: number };
  threshold?: number;
  rootMargin?: string;
  textAlign?: 'left' | 'center' | 'right';
  onLetterAnimationComplete?: () => void;
}

interface TextElement {
  text: string;
  isLineBreak: boolean;
}

const SplitText = forwardRef<HTMLSpanElement, SplitTextProps>(({
  text,
  className = '',
  delay = 30,
  duration = 0.5,
  ease = 'power3.out',
  splitType = 'chars',
  from = { opacity: 0, y: 30 },
  to = { opacity: 1, y: 0 },
  textAlign = 'left',
  onLetterAnimationComplete
}, ref) => {
  const elementsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const [isAnimated, setIsAnimated] = useState(false);

  // Split text while preserving line breaks
  const lines = text.split('\n');
  const elements: TextElement[] = [];
  
  lines.forEach((line, lineIndex) => {
    if (splitType === 'words') {
      const words = line.split(' ').filter(w => w.length > 0);
      words.forEach(word => {
        elements.push({ text: word, isLineBreak: false });
      });
    } else {
      line.split('').forEach(char => {
        elements.push({ text: char, isLineBreak: false });
      });
    }
    // Add line break marker except for last line
    if (lineIndex < lines.length - 1) {
      elements.push({ text: '', isLineBreak: true });
    }
  });

  useEffect(() => {
    if (isAnimated) return;

    const timer = setTimeout(() => {
      const validElements = elementsRef.current.filter(el => el !== null);
      
      if (validElements.length > 0) {
        gsap.fromTo(
          validElements,
          from,
          {
            ...to,
            duration,
            ease,
            stagger: delay / 1000,
            onComplete: () => {
              if (onLetterAnimationComplete) {
                onLetterAnimationComplete();
              }
            }
          }
        );
      }
      
      setIsAnimated(true);
    }, 50);

    return () => clearTimeout(timer);
  }, [delay, duration, ease, from, to, isAnimated, onLetterAnimationComplete]);

  let elementIndex = 0;

  return (
    <span 
      ref={ref} 
      className={`inline-block ${className}`}
      style={{ textAlign, whiteSpace: 'pre-wrap' }}
    >
      {elements.map((element, index) => {
        if (element.isLineBreak) {
          return <br key={`br-${index}`} />;
        }
        
        const currentIndex = elementIndex;
        elementIndex++;
        
        return (
          <span
            key={index}
            ref={el => { elementsRef.current[currentIndex] = el; }}
            style={{
              display: 'inline-block',
              opacity: 0,
              marginRight: splitType === 'words' ? '0.25em' : '0',
            }}
          >
            {element.text === ' ' ? '\u00A0' : element.text}
          </span>
        );
      })}
    </span>
  );
});

SplitText.displayName = 'SplitText';

export default SplitText;
