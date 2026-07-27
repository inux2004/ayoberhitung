import React from "react";

export const Background: React.FC = () => {
  const bubbles = React.useMemo(() => {
    return Array.from({ length: 9 }).map((_, i) => {
      const size = 5 + Math.random() * 13;
      return {
        id: i,
        size: `${size}vmin`,
        left: `${Math.random() * 100}%`,
        duration: `${16 + Math.random() * 16}s`,
        delay: `${-Math.random() * 24}s`,
      };
    });
  }, []);

  return (
    <div className="bg-backdrop" aria-hidden="true">
      <div className="glow" />
      {bubbles.map((b) => (
        <div
          key={b.id}
          className="bub"
          style={{
            width: b.size,
            height: b.size,
            left: b.left,
            animationDuration: b.duration,
            animationDelay: b.delay,
          }}
        />
      ))}
    </div>
  );
};
