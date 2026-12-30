type LetterRevealProps = {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
};

export function LetterReveal({
  text,
  className = "",
  delay = 0,
  stagger = 16,
}: LetterRevealProps) {
  const words = text.split(" ");

  return (
    <span className={className}>
      {words.map((word, wordIndex) => {
        const startIndex = words
          .slice(0, wordIndex)
          .reduce((sum, current) => sum + current.length + 1, 0);

        return (
          <span key={`${word}-${wordIndex}`}>
            <span className="letter-word">
              {word.split("").map((char, charOffset) => (
                <span
                  key={`${word}-${startIndex + charOffset}`}
                  className="letter-char"
                  style={{
                    animationDelay: `${delay + (startIndex + charOffset) * stagger}ms`,
                  }}
                >
                  {char}
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 ? " " : null}
          </span>
        );
      })}
    </span>
  );
}
