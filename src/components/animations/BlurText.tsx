import { useEffect, useState, forwardRef } from 'react';

interface BlurTextProps {
  text: string;
  delay?: number;
  animateBy?: 'words' | 'chars';
  direction?: 'top' | 'bottom' | 'left' | 'right';
  onAnimationComplete?: () => void;
  className?: string;
}

const BlurText = forwardRef<HTMLSpanElement, BlurTextProps>(({
  text,
  delay = 50,
  animateBy = 'words',
  direction = 'top',
  onAnimationComplete,
  className = ''
}, ref) => {
  const [animatedIndices, setAnimatedIndices] = useState<Set<number>>(new Set());
  const [allComplete, setAllComplete] = useState(false);

  // Split text while preserving line breaks
  const lines = text.split('\n');
  const elements: { text: string; isLineBreak: boolean }[] = [];
  
  lines.forEach((line, lineIndex) => {
    if (animateBy === 'words') {
      const words = line.split(' ').filter(w => w.length > 0);
      words.forEach((word, wordIndex) => {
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
    if (allComplete) return;
    
    const timers: NodeJS.Timeout[] = [];
    
    elements.forEach((_, index) => {
      const timer = setTimeout(() => {
        setAnimatedIndices(prev => {
          const newSet = new Set(prev);
          newSet.add(index);
          return newSet;
        });
      }, 50 + index * delay);
      timers.push(timer);
    });

    // Trigger completion callback after all animations
    const completeTimer = setTimeout(() => {
      setAllComplete(true);
      if (onAnimationComplete) {
        onAnimationComplete();
      }
    }, 50 + elements.length * delay + 400);
    timers.push(completeTimer);

    return () => timers.forEach(t => clearTimeout(t));
  }, [text, delay, onAnimationComplete, allComplete, elements.length]);

  const getTransform = (animated: boolean) => {
    if (animated) return 'translate(0, 0)';
    
    switch (direction) {
      case 'top': return 'translateY(-10px)';
      case 'bottom': return 'translateY(10px)';
      case 'left': return 'translateX(-10px)';
      case 'right': return 'translateX(10px)';
      default: return 'translateY(-10px)';
    }
  };

  return (
    <span ref={ref} className={`inline ${className}`} style={{ whiteSpace: 'pre-wrap' }}>
      {elements.map((element, index) => {
        if (element.isLineBreak) {
          return <br key={`br-${index}`} />;
        }
        
        const isAnimated = animatedIndices.has(index);
        
        return (
          <span
            key={index}
            style={{
              display: 'inline-block',
              opacity: isAnimated ? 1 : 0,
              filter: isAnimated ? 'blur(0px)' : 'blur(4px)',
              transform: getTransform(isAnimated),
              transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
              marginRight: animateBy === 'words' ? '0.25em' : '0',
            }}
          >
            {element.text}
          </span>
        );
      })}
    </span>
  );
});

BlurText.displayName = 'BlurText';

export default BlurText;
