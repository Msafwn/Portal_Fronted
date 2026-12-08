import React, { useState, useEffect, useActionState } from 'react';
import {
  Send,
  Sparkles,
  RotateCcw,
  FileText,
} from 'lucide-react';
import { CareerLoaderMark } from '../common/PageLoader';

const InterviewAnswerBox = ({
  question,
  savedAnswer = '',
  onSubmitAnswer,
  isEvaluating = false,
  feedback = null,
}) => {
  const [answer, setAnswer] = useState(savedAnswer || '');

  // React 19: useActionState for interview answer submission action
  const [submissionState, submitAction, isSubmittingAction] = useActionState(
    async (_prevState) => {
      if (!answer.trim()) return { success: false, error: 'Answer is empty' };
      await onSubmitAnswer(answer);
      return { success: true, error: null };
    },
    { success: false, error: null }
  );

  // Sync when question changes
  useEffect(() => {
    setAnswer(savedAnswer || '');
  }, [question?.id, savedAnswer]);

  const wordCount = answer.trim() ? answer.trim().split(/\s+/).length : 0;

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!answer.trim() || isEvaluating || isSubmittingAction) return;
    submitAction();
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <FileText className="w-4 h-4 text-blue-600" />
          Your Response / Solution
        </label>
      </div>

      {/* Answer Text Area */}
      <div className="relative">
        <textarea
          rows={7}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={`Type your answer for Question ${question.id}... Be clear, mention specific engineering mechanisms, and support with concrete examples.`}
          className="w-full text-sm text-slate-800 p-4 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 bg-slate-50/50 hover:bg-white focus:bg-white transition-all resize-y leading-relaxed"
        />

        {/* Word count pill */}
        <div className="absolute right-3 bottom-3 text-[11px] font-medium text-slate-400 bg-white/90 px-2 py-0.5 rounded-md border border-slate-200/80 shadow-2xs pointer-events-none">
          {wordCount} words {wordCount < 20 ? '(aim for 30+)' : '✓'}
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
        {/* Submit Button */}
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          {feedback && (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={isEvaluating}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Re-grade</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!answer.trim() || isEvaluating || isSubmittingAction}
            className="flex-1 sm:flex-initial px-6 py-2.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group"
          >
            {isEvaluating || isSubmittingAction ? (
              <>
                <CareerLoaderMark className="h-4 w-4" />
                <span>AI Scoring in Progress...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
                <span>{feedback ? 'Update & Re-Evaluate' : 'Submit for AI Scoring'}</span>
                <Send className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewAnswerBox;
