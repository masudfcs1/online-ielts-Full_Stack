import { env } from '@/config';
import { AppError } from '@/helpers/error.helper';

export interface WritingCriteriaResult {
  criterion:
    | 'TASK_ACHIEVEMENT_RESPONSE'
    | 'COHERENCE_AND_COHESION'
    | 'LEXICAL_RESOURCE'
    | 'GRAMMATICAL_RANGE_AND_ACCURACY';
  label: string;
  band: number;
  summary: string;
  strengths: string[];
  improvements: string[];
}

export interface WritingAiResponse {
  overallEstimatedBand: number;
  isOfficialDisclaimer: string;
  wordCount: number;
  criteria: WritingCriteriaResult[];
  grammarMistakes: Array<{ original: string; correction: string; explanation: string }>;
  vocabularyUpgrades: Array<{ basic: string; advanced: string; context: string }>;
  sentenceSuggestions: Array<{ original: string; improved: string; reason: string }>;
  paragraphFeedback: Array<{ paragraphIndex: number; feedback: string; focusArea: string }>;
  weaknesses: string[];
  nextSteps: string[];
  evaluatedAt: string;
  provider: string;
  model: string;
}

export interface RewriteAiResponse {
  originalText: string;
  rewrittenText: string;
  targetBand: number;
  originalEstimatedBand: number;
  rewrittenEstimatedBand: number;
  sentenceChanges: Array<{
    original: string;
    rewritten: string;
    category: 'GRAMMAR' | 'VOCABULARY' | 'STRUCTURE' | 'COHESION';
    explanation: string;
  }>;
  summaryNotes: string[];
}

export interface SpeakingAiResponse {
  overallEstimatedBand: number;
  isOfficialDisclaimer: string;
  criteria: Array<{
    label:
      | 'Fluency and Coherence'
      | 'Lexical Resource'
      | 'Grammatical Range and Accuracy'
      | 'Pronunciation';
    band: number;
    feedback: string;
  }>;
  transcript: string;
  pronunciationNotes: string[];
  vocabularyRecommendations: Array<{ used: string; suggested: string; note: string }>;
  grammarCorrections: Array<{ spoken: string; corrected: string; rule: string }>;
  fluencySuggestions: string[];
  recommendedNextPractice: string;
  evaluatedAt: string;
  provider: string;
  model: string;
}

const OFFICIAL_DISCLAIMER =
  'Illustrative AI estimate aligned with Cambridge IELTS public band descriptors. Not an official IELTS score.';

const DEFAULT_GEMINI_MODELS: string[] = [
  'gemini-3.6-flash',
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
];

export class AiProviderService {
  getGeminiKeys(): string[] {
    const raw = [
      ...(env.GEMINI_API_KEYS ? env.GEMINI_API_KEYS.split(',') : []),
      ...(env.GEMINI_API_KEY ? [env.GEMINI_API_KEY] : []),
    ]
      .map((k) => k.trim())
      .filter(Boolean);
    return Array.from(new Set(raw));
  }

  getGeminiModels(): string[] {
    const raw = [
      ...(env.AI_MODEL ? [env.AI_MODEL] : []),
      ...DEFAULT_GEMINI_MODELS,
    ]
      .map((m) => m.trim())
      .filter(Boolean);
    return Array.from(new Set(raw));
  }

  isConfigured(): boolean {
    return Boolean(this.getGeminiKeys().length > 0 || env.OPENAI_API_KEY);
  }

  getActiveProviderName(): { provider: string; model: string } | null {
    if (this.getGeminiKeys().length > 0) {
      return { provider: 'gemini', model: this.getGeminiModels()[0] || 'gemini-flash-latest' };
    }
    if (env.OPENAI_API_KEY) {
      return { provider: 'openai', model: env.AI_MODEL || 'gpt-4o-mini' };
    }
    return null;
  }

  private async callJsonCompletion<T>(systemPrompt: string, userPrompt: string): Promise<T> {
    const geminiKeys = this.getGeminiKeys();
    if (geminiKeys.length > 0) {
      const models = this.getGeminiModels();
      let lastError: AppError | null = null;

      for (const apiKey of geminiKeys) {
        for (const model of models) {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
          try {
            const res = await fetch(url, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
                generationConfig: { responseMimeType: 'application/json' },
              }),
            });
            if (!res.ok) {
              lastError = AppError.badGateway(`Gemini AI API (${model}) returned HTTP ${res.status}`);
              if (res.status === 401 || res.status === 403) break;
              continue;
            }
            const json = (await res.json()) as {
              candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
            };
            const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) {
              lastError = AppError.badGateway(`Empty response from Gemini AI API (${model})`);
              continue;
            }
            return JSON.parse(text) as T;
          } catch (err) {
            lastError =
              err instanceof AppError
                ? err
                : AppError.badGateway(`Failed to reach Gemini AI API (${model})`);
          }
        }
      }

      if (!env.OPENAI_API_KEY) {
        throw lastError ?? AppError.badGateway('All configured Gemini API keys failed');
      }
    }

    if (env.OPENAI_API_KEY) {
      const model = env.AI_MODEL || 'gpt-4o-mini';
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      if (!res.ok) {
        throw AppError.badGateway(`OpenAI API returned HTTP ${res.status}`);
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = json.choices?.[0]?.message?.content;
      if (!text) throw AppError.badGateway('Empty response from OpenAI API');
      return JSON.parse(text) as T;
    }

    throw AppError.serviceUnavailable(
      'Third-party AI provider credentials (GEMINI_API_KEY or OPENAI_API_KEY) are not configured.'
    );
  }

  async evaluateWriting(input: {
    prompt: string;
    taskType: string;
    plainText: string;
    wordCount: number;
  }): Promise<WritingAiResponse> {
    const active = this.getActiveProviderName();
    if (!active) {
      throw AppError.serviceUnavailable(
        'AI evaluation provider credentials (GEMINI_API_KEY or OPENAI_API_KEY) are not configured.'
      );
    }

    const system =
      'You are an IELTS Writing evaluator. Return strictly valid JSON with keys: overallEstimatedBand (number), criteria (4 items matching TASK_ACHIEVEMENT_RESPONSE, COHERENCE_AND_COHESION, LEXICAL_RESOURCE, GRAMMATICAL_RANGE_AND_ACCURACY), grammarMistakes, vocabularyUpgrades, sentenceSuggestions, paragraphFeedback, weaknesses, nextSteps.';
    const payload = await this.callJsonCompletion<
      Omit<
        WritingAiResponse,
        'isOfficialDisclaimer' | 'wordCount' | 'evaluatedAt' | 'provider' | 'model'
      >
    >(
      system,
      `Task (${input.taskType}): ${input.prompt}\nWord count: ${input.wordCount}\nCandidate response:\n${input.plainText}`
    );

    return {
      ...payload,
      wordCount: input.wordCount,
      isOfficialDisclaimer: OFFICIAL_DISCLAIMER,
      evaluatedAt: new Date().toISOString(),
      provider: active.provider,
      model: active.model,
    };
  }

  async rewriteWriting(input: {
    originalText: string;
    taskType: string;
    targetBand: number;
  }): Promise<RewriteAiResponse> {
    if (!this.isConfigured()) {
      throw AppError.serviceUnavailable(
        'AI Essay Rewriter requires GEMINI_API_KEY or OPENAI_API_KEY configured on the backend.'
      );
    }
    const system =
      'You are an IELTS Academic Writing coach. Return JSON with keys: rewrittenText, originalEstimatedBand, rewrittenEstimatedBand, sentenceChanges (array of {original, rewritten, category, explanation}), summaryNotes.';
    const result = await this.callJsonCompletion<
      Omit<RewriteAiResponse, 'originalText' | 'targetBand'>
    >(
      system,
      `Rewrite this ${input.taskType} response to IELTS Band ${input.targetBand}:\n${input.originalText}`
    );
    return {
      originalText: input.originalText,
      targetBand: input.targetBand,
      ...result,
    };
  }

  async evaluateSpeaking(input: {
    topicTitle: string;
    part: string;
    transcript: string;
  }): Promise<SpeakingAiResponse> {
    const active = this.getActiveProviderName();
    if (!active) {
      throw AppError.serviceUnavailable(
        'AI Speaking evaluation requires GEMINI_API_KEY or OPENAI_API_KEY configured on the backend.'
      );
    }

    const system =
      'You are an IELTS Speaking assessor. Return JSON with keys: overallEstimatedBand, criteria (4 items: Fluency and Coherence, Lexical Resource, Grammatical Range and Accuracy, Pronunciation), pronunciationNotes, vocabularyRecommendations, grammarCorrections, fluencySuggestions, recommendedNextPractice.';
    const result = await this.callJsonCompletion<
      Omit<
        SpeakingAiResponse,
        'isOfficialDisclaimer' | 'transcript' | 'evaluatedAt' | 'provider' | 'model'
      >
    >(
      system,
      `Topic: ${input.topicTitle} (Part ${input.part})\nCandidate transcript:\n${input.transcript}`
    );
    return {
      ...result,
      transcript: input.transcript,
      isOfficialDisclaimer: OFFICIAL_DISCLAIMER,
      evaluatedAt: new Date().toISOString(),
      provider: active.provider,
      model: active.model,
    };
  }

  async examinerTurn(input: {
    part: number;
    userTranscript: string;
  }): Promise<{ examinerReply: string; followUpQuestion: string; isComplete: boolean }> {
    if (!this.isConfigured()) {
      throw AppError.serviceUnavailable(
        'AI Speaking Examiner requires GEMINI_API_KEY or OPENAI_API_KEY configured on the backend.'
      );
    }
    return this.callJsonCompletion(
      'You are a friendly IELTS Speaking Examiner. Return JSON: { examinerReply, followUpQuestion, isComplete }.',
      `Part ${input.part}. Candidate said: ${input.userTranscript}`
    );
  }

  async tutorChat(input: { message: string; language: 'en' | 'bn' | 'bilingual' }): Promise<{
    reply: string;
    recommendedExercises: Array<{ title: string; route: string }>;
  }> {
    if (!this.isConfigured()) {
      throw AppError.serviceUnavailable(
        'AI IELTS Tutor requires GEMINI_API_KEY or OPENAI_API_KEY configured on the backend.'
      );
    }
    return this.callJsonCompletion(
      `You are an expert IELTS tutor. Reply in ${input.language} language mode. Return JSON: { reply, recommendedExercises: [{ title, route }] }.`,
      input.message
    );
  }

  async generateIeltsQuestionSet(input: {
    topic: string;
    skill: 'READING' | 'LISTENING' | 'WRITING' | 'SPEAKING' | 'FULL_MOCK';
    track: 'ACADEMIC' | 'GENERAL_TRAINING';
    difficulty: 'FOUNDATION' | 'INTERMEDIATE' | 'ADVANCED' | 'BAND_8_PLUS';
    questionCount?: number;
    followUpInstruction?: string;
  }): Promise<Record<string, unknown>> {
    if (!this.isConfigured()) {
      throw AppError.serviceUnavailable(
        'AI Question Set Generator requires GEMINI_API_KEYS, GEMINI_API_KEY, or OPENAI_API_KEY configured on the backend.'
      );
    }

    const systemPrompt = [
      'You are an expert Cambridge IELTS exam author.',
      'Generate a complete, authentic IELTS question set in strict JSON.',
      'Return JSON with keys: title, subtitle, skill, track, difficulty, durationMinutes, assistantSummary, sections.',
      'Each section in sections[] must have: id, order, title, skill (READING|LISTENING|WRITING|SPEAKING), instructions, durationMinutes, questionGroups (array).',
      'For READING sections: include passageTitle, passageSubtitle, paragraphs: [{ label: "A", text: "..." }], vocabularyGlossary: [{ term, partOfSpeech, meaning, bnMeaning }], and questionGroups with types like TRUE_FALSE_NOT_GIVEN, MULTIPLE_CHOICE, SUMMARY_COMPLETION, MATCHING_HEADINGS, SHORT_ANSWER.',
      'For LISTENING sections: include accent, transcript: [{ speaker, timestamp, text }], and questionGroups with FORM_COMPLETION, MULTIPLE_CHOICE, NOTE_COMPLETION, SHORT_ANSWER.',
      'For WRITING sections: include writingTaskType (TASK_1_ACADEMIC|TASK_1_GT|TASK_2), writingPrompt, minWords, modelAnswer, and rubricNotes (string[]).',
      'For SPEAKING sections: include speakingParts: [{ part: 1|2|3, title, prompt, bulletPoints?: string[], sampleAnswer: string }].',
      'Every question in questionGroups[].questions[] must have: id, questionNumber, type, prompt, options (for MCQ/matching: [{ id, label, text }]), correctAnswers (string[]), explanation, evidenceParagraph (for Reading), marks: 1.',
      'Ensure startNumber and endNumber on each group match the questionNumber sequence.',
    ].join(' ');

    const userPrompt = [
      `Topic: ${input.topic}`,
      `Skill: ${input.skill}`,
      `Track: ${input.track}`,
      `Difficulty: ${input.difficulty}`,
      `Target Question Count: ${input.questionCount ?? 6}`,
      input.followUpInstruction ? `Refinement instruction: ${input.followUpInstruction}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return this.callJsonCompletion<Record<string, unknown>>(systemPrompt, userPrompt);
  }
}

export const aiProviderService = new AiProviderService();
