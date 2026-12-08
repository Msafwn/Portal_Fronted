import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { CareerLoaderMark } from '../components/common/PageLoader';
import {
  getInterviewQuestions,
  evaluateCandidateAnswer,
  PRESET_ROLES,
  saveInterviewToDb,
  fetchMyInterviewHistory,
  deleteInterviewFromDb,
} from '../services/interviewPrepService';
import {
  InterviewSetupCard,
  InterviewProgressBar,
  InterviewQuestionCard,
  InterviewAnswerBox,
  InterviewFeedbackCard,
  InterviewSummaryScorecard,
} from '../components/interview';
import { Clock, Trash2, Award, ArrowRight, X } from 'lucide-react';

const InterviewPrep = () => {
  const [stage, setStage] = useState('setup'); // 'setup' | 'interview' | 'summary'
  const [selectedRole, setSelectedRole] = useState(PRESET_ROLES[0]);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [currentDbId, setCurrentDbId] = useState(null);
  
  // History state
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState('');

  const loadHistory = async () => {
    setLoadingHistory(true);
    setHistoryError('');
    try {
      const records = await fetchMyInterviewHistory();
      setHistory(records);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'Could not load interview history.';
      setHistoryError(message);
      toast.error(message);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Handle starting the interview
  const handleStartInterview = async (role) => {
    setLoading(true);
    try {
      setSelectedRole(role);
      const generatedQuestions = await getInterviewQuestions(role);
      setQuestions(generatedQuestions);
      setCurrentIndex(0);
      setAnswers({});
      setStage('interview');

      setCurrentDbId(null);
      try {
        const saved = await saveInterviewToDb({
          role,
          questions: generatedQuestions,
          answers: {},
          status: 'in_progress',
        });
        setCurrentDbId(saved._id);
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
          error.message ||
          'Interview started, but it could not be saved to history.'
        );
      }

      toast.success(`🚀 Mock Interview started for ${role.title}! 10 Questions loaded.`);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        error.friendlyMessage ||
        error.message ||
        'Could not generate interview questions.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle submitting single answer for AI scoring
  const handleSubmitAnswer = async (answerText) => {
    const currentQ = questions[currentIndex];
    if (!currentQ) return;

    setIsEvaluating(true);
    try {
      const evaluation = await evaluateCandidateAnswer({
        role: selectedRole.title,
        department: selectedRole.department,
        question: currentQ,
        answer: answerText,
        category: currentQ.type || 'Technical',
      });

      const updatedAnswers = {
        ...answers,
        [currentQ.id]: {
          answer: answerText,
          score: evaluation.score,
          feedback: evaluation,
          submitted: true,
        },
      };

      setAnswers(updatedAnswers);

      // Persist answer update to MongoDB
      if (currentDbId) {
        try {
          await saveInterviewToDb({
            sessionId: currentDbId,
            role: selectedRole,
            questions,
            answers: updatedAnswers,
            status: 'in_progress',
          });
        } catch (error) {
          toast.error(
            error.response?.data?.message ||
            error.message ||
            'Your answer was evaluated but could not be saved.'
          );
        }
      }

      toast.success(`AI Graded: ${evaluation.score}/10 points (${evaluation.verdict})`);
    } catch (error) {
      toast.error(
        error.response?.data?.detail ||
        error.friendlyMessage ||
        error.message ||
        'AI answer evaluation failed.'
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      finishAndSave('completed');
    }
  };

  const finishAndSave = async (status = 'completed') => {
    setStage('summary');
    if (currentDbId) {
      try {
        await saveInterviewToDb({
          sessionId: currentDbId,
          role: selectedRole,
          questions,
          answers,
          status,
        });
        await loadHistory();
        toast.success('Interview completed and saved to your account.');
        return;
      } catch (error) {
        toast.error(
          error.response?.data?.message ||
          error.message ||
          'Interview completed, but it could not be saved.'
        );
        return;
      }
    }
    toast.error('Interview completed, but no saved history record is available.');
  };

  const handleFinishSession = () => {
    finishAndSave('completed');
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setStage('interview');
    toast('Session reset. Good luck!', { icon: '🔄' });
  };

  const handleChangeRole = () => {
    setAnswers({});
    setCurrentIndex(0);
    setQuestions([]);
    setCurrentDbId(null);
    setStage('setup');
  };

  const handleResumePastInterview = (item) => {
    if (!item.role?.title || !Array.isArray(item.questions) || item.questions.length === 0) {
      toast.error('This saved interview does not contain a role and questions to resume.');
      return;
    }

    setSelectedRole(item.role);
    setQuestions(item.questions);
    setAnswers(item.answers || {});
    setCurrentDbId(item._id);
    setShowHistory(false);

    if (item.status === 'completed') {
      setStage('summary');
      toast.success(`Loaded completed scorecard for ${item.role?.title}!`);
    } else {
      setStage('interview');
      // Find first unanswered question
      const firstUnanswered = (item.questions || []).findIndex(
        (q) => !item.answers?.[q.id]?.submitted
      );
      setCurrentIndex(firstUnanswered !== -1 ? firstUnanswered : 0);
      toast.success(`Resumed in-progress interview for ${item.role?.title}!`);
    }
  };

  const handleDeleteHistory = async (id, e) => {
    e.stopPropagation();
    try {
      await deleteInterviewFromDb(id);
      setHistory((prev) => prev.filter((item) => item._id !== id));
      toast.success('Interview history record removed.');
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
        error.message ||
        'Could not delete interview history record.'
      );
    }
  };

  const currentQ = questions[currentIndex];
  const currentAnswerData = currentQ ? answers[currentQ.id] : null;

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
      <header className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            Interview practice
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Practice for a role and get feedback on your answers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            loadHistory();
            setShowHistory(true);
          }}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:self-auto"
        >
          <Clock className="h-4 w-4" />
          <span>History</span>
        </button>
      </header>

      {/* Stage 1: Setup & Role Picking */}
      {stage === 'setup' && (
        <InterviewSetupCard
          onStartInterview={handleStartInterview}
          loading={loading}
        />
      )}

      {/* Stage 2: 10 Questions In-Progress Stepper */}
      {stage === 'interview' && currentQ && (
        <div className="space-y-6 animate-fade-in">
          {/* Top Progress & Stepper Bar */}
          <InterviewProgressBar
            questions={questions}
            currentIndex={currentIndex}
            onSelectIndex={(idx) => setCurrentIndex(idx)}
            answers={answers}
            onFinishSession={handleFinishSession}
            roleTitle={selectedRole?.title}
          />

          {/* Question Prompt Card */}
          <InterviewQuestionCard
            question={currentQ}
            index={currentIndex}
            totalQuestions={questions.length}
          />

          {/* Real-time AI Feedback Result (if already evaluated) */}
          {currentAnswerData?.feedback && (
            <InterviewFeedbackCard
              feedback={currentAnswerData.feedback}
              onNextQuestion={handleNextQuestion}
              isLastQuestion={currentIndex === questions.length - 1}
              onFinishSession={handleFinishSession}
            />
          )}

          {/* Answer Box & Voice Dictation */}
          <InterviewAnswerBox
            question={currentQ}
            savedAnswer={currentAnswerData?.answer || ''}
            onSubmitAnswer={handleSubmitAnswer}
            isEvaluating={isEvaluating}
            feedback={currentAnswerData?.feedback}
          />
        </div>
      )}

      {/* Stage 3: Final Comprehensive Scorecard */}
      {stage === 'summary' && (
        <InterviewSummaryScorecard
          role={selectedRole}
          questions={questions}
          answers={answers}
          onRetake={handleRetake}
          onChangeRole={handleChangeRole}
        />
      )}

      {/* Past Interviews History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    History
                  </h3>
                  <p className="text-xs text-slate-500">
                    Your previous mock interviews & scorecards
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3 flex-1">
              {loadingHistory ? (
                <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-500">
                  <CareerLoaderMark className="h-5 w-5" />
                  <span>Loading history...</span>
                </div>
              ) : historyError ? (
                <p className="py-12 text-center text-sm text-rose-600">
                  Could not load interview history: {historyError}
                </p>
              ) : history.length === 0 ? (
                <div className="py-12 text-center">
                  <span className="text-4xl">📝</span>
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    No past mock interviews found.
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Start an interview to create a history record.
                  </p>
                </div>
              ) : (
                history.map((item) => {
                  const dateStr = item.updatedAt
                    ? new Date(item.updatedAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'Date not available';

                  return (
                    <div
                      key={item._id}
                      onClick={() => handleResumePastInterview(item)}
                      className="group p-4 rounded-2xl border border-slate-200 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/40 transition cursor-pointer flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-2xl">{item.role?.icon || '💼'}</span>
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 truncate">
                            {item.role?.title || 'Role not specified'}
                          </h4>
                          <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                            <span>{dateStr}</span>
                            <span>•</span>
                            <span className="capitalize">{item.status || 'Status not specified'}</span>
                            <span>•</span>
                            <span>
                              {item.answeredCount ?? 0} / {item.totalQuestions ?? item.questions?.length ?? 0} Answered
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-base font-extrabold text-blue-600">
                            {item.answeredCount ? `${item.averageScore} / 10` : '—'}
                          </div>
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                            Avg Score
                          </span>
                        </div>
                        <button
                          onClick={(e) => handleDeleteHistory(item._id, e)}
                          title="Delete session"
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
              <button
                onClick={() => setShowHistory(false)}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer shadow-2xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InterviewPrep;
