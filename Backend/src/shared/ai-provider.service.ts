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

export class AiProviderService {
  isConfigured(): boolean {
    return Boolean(env.GEMINI_API_KEY || env.OPENAI_API_KEY);
  }

  getActiveProviderName(): { provider: string; model: string } | null {
    if (env.GEMINI_API_KEY) {
      return { provider: 'gemini', model: env.AI_MODEL || 'gemini-2.5-flash' };
    }
    if (env.OPENAI_API_KEY) {
      return { provider: 'openai', model: env.AI_MODEL || 'gpt-4o-mini' };
    }
    return null;
  }

  private async callJsonCompletion<T>(systemPrompt: string, userPrompt: string): Promise<T> {
    if (env.GEMINI_API_KEY) {
      const model = env.AI_MODEL || 'gemini-2.5-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      });
      if (!res.ok) {
        throw AppError.badGateway(`Gemini AI API returned HTTP ${res.status}`);
      }
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw AppError.badGateway('Empty response from Gemini AI API');
      return JSON.parse(text) as T;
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
}

export const aiProviderService = new AiProviderService();
