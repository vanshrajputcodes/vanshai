import { Sparkles } from 'lucide-react';

interface SuggestedQuestionsProps {
  onSelectQuestion: (question: string) => void;
}

const SuggestedQuestions = ({ onSelectQuestion }: SuggestedQuestionsProps) => {
  const questions = [
    'Bhai coding kaise seekhu? 💻',
    'AI ke baare mein batao 🤖',
    'Startup kaise start karu? 🚀',
    'Job interview tips de 📝',
    'Freelancing kaise karu? 💰',
    'DSA important hai kya? 🧮'
  ];

  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3 px-1">
        <Sparkles size={16} className="text-chat-accent" />
        <span className="text-chat-text-secondary text-sm">Try asking</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {questions.map((question, index) => (
          <button
            key={index}
            onClick={() => onSelectQuestion(question)}
            className="px-3 py-2 bg-chat-surface border border-chat-border rounded-full text-sm text-chat-text hover:bg-chat-border/50 transition-colors active:scale-95"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SuggestedQuestions;
