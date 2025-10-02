import { pipeline, env } from '@xenova/transformers';
// Removing natural.js as it's causing issues in browser environment
// We'll use a simpler approach for text processing

// Configure Transformers.js to use local models
env.allowLocalModels = false;
env.useBrowserCache = true;

interface TranscriptSegment {
  text: string;
  timestamp?: number;
  speaker?: string;
}

interface SummaryResult {
  summary: string;
  keyPoints: string[];
  emotionalTone: string;
  therapeuticInsights: string[];
  confidence: number;
}

class LocalSummarizer {
  private summarizer: any = null;
  private isLoading = false;

  async initialize() {
    if (this.isLoading) return;
    if (this.summarizer) return this.summarizer;

    this.isLoading = true;
    try {
      console.log('Loading local ML model for summarization...');
      // Use a smaller model that works in browser
      this.summarizer = await pipeline('summarization', 'Xenova/distilbart-cnn-6-6');
      console.log('Local ML model loaded successfully');
    } catch (error) {
      console.warn('Failed to load ML model, falling back to rule-based summarization', error);
      this.summarizer = null;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Main summarization function - tries ML first, falls back to rule-based
   */
  async summarizeTranscript(
    transcript: string | TranscriptSegment[],
    options: { maxLength?: number; useML?: boolean } = {}
  ): Promise<SummaryResult> {
    const text = this.extractText(transcript);

    // Try ML summarization first if enabled
    if (options.useML !== false && this.summarizer) {
      try {
        return await this.mlSummarize(text, options.maxLength);
      } catch (error) {
        console.warn('ML summarization failed, using rule-based approach', error);
      }
    }

    // Fallback to rule-based summarization
    return this.ruleBasedSummarize(text);
  }

  /**
   * ML-based summarization using Transformers.js
   */
  private async mlSummarize(text: string, maxLength = 150): Promise<SummaryResult> {
    await this.initialize();

    if (!this.summarizer) {
      return this.ruleBasedSummarize(text);
    }

    // Chunk text if it's too long (model has token limits)
    const chunks = this.chunkText(text, 500);
    const summaries: string[] = [];

    for (const chunk of chunks) {
      const result = await this.summarizer(chunk, {
        max_length: maxLength,
        min_length: 30,
      });
      summaries.push(result[0].summary_text);
    }

    // Combine summaries if multiple chunks
    const finalSummary = summaries.length > 1
      ? await this.summarizer(summaries.join(' '), { max_length: maxLength })
      : summaries[0];

    // Extract additional insights using rule-based methods
    const keyPoints = this.extractKeyPoints(text);
    const emotionalTone = this.analyzeEmotionalTone(text);
    const insights = this.extractTherapeuticInsights(text);

    return {
      summary: typeof finalSummary === 'string' ? finalSummary : finalSummary[0].summary_text,
      keyPoints,
      emotionalTone,
      therapeuticInsights: insights,
      confidence: 0.75 // ML confidence is moderate
    };
  }

  /**
   * Rule-based summarization as fallback
   */
  private ruleBasedSummarize(text: string): SummaryResult {
    const sentences = this.splitIntoSentences(text);

    // Score sentences
    const scoredSentences = sentences.map(sentence => {
      const words = this.tokenize(sentence.toLowerCase());
      let score = 0;

      // Score based on:
      // 1. Sentence position (first and last sentences often important)
      const position = sentences.indexOf(sentence);
      if (position < 3 || position > sentences.length - 3) score += 0.2;

      // 2. Contains EMDR-specific keywords
      const emdrKeywords = [
        'target', 'memory', 'feeling', 'belief', 'emotion', 'body',
        'sensation', 'distress', 'calm', 'safe', 'process', 'bilateral',
        'sud', 'voc', 'positive', 'negative', 'cognition'
      ];

      words.forEach(word => {
        if (emdrKeywords.includes(word)) score += 0.5;
      });

      // 3. Word frequency scoring
      const wordFreq = this.getWordFrequency(words);
      Object.values(wordFreq).forEach((freq: any) => {
        score += freq * 0.1;
      });

      return { sentence, score };
    });

    // Select top sentences
    const topSentences = scoredSentences
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .sort((a, b) => sentences.indexOf(a.sentence) - sentences.indexOf(b.sentence))
      .map(s => s.sentence);

    const summary = topSentences.join(' ');
    const keyPoints = this.extractKeyPoints(text);
    const emotionalTone = this.analyzeEmotionalTone(text);
    const insights = this.extractTherapeuticInsights(text);

    return {
      summary,
      keyPoints,
      emotionalTone,
      therapeuticInsights: insights,
      confidence: 0.5 // Rule-based confidence is lower
    };
  }

  /**
   * Extract key points using keyword extraction
   */
  private extractKeyPoints(text: string): string[] {
    const sentences = this.splitIntoSentences(text);
    const keyPoints: string[] = [];

    // Look for sentences with action words or transitions
    const actionPatterns = [
      /\b(realized|understood|felt|noticed|remembered|discovered)\b/i,
      /\b(when|after|before|during|while)\b.*\b(I|me|my)\b/i,
      /\b(helped|worked|processed|released|changed)\b/i
    ];

    sentences.forEach(sentence => {
      actionPatterns.forEach(pattern => {
        if (pattern.test(sentence) && !keyPoints.includes(sentence)) {
          keyPoints.push(sentence.substring(0, 100) + (sentence.length > 100 ? '...' : ''));
        }
      });
    });

    return keyPoints.slice(0, 5);
  }

  /**
   * Analyze emotional tone of the session
   */
  private analyzeEmotionalTone(text: string): string {
    const words = this.tokenize(text.toLowerCase());

    // Simple sentiment analysis based on keyword presence
    const positiveWords = ['happy', 'calm', 'peaceful', 'good', 'better', 'improved', 'confident', 'safe'];
    const negativeWords = ['sad', 'angry', 'scared', 'anxious', 'worried', 'bad', 'worse', 'fearful'];

    let positiveCount = 0;
    let negativeCount = 0;

    words.forEach(word => {
      if (positiveWords.includes(word)) positiveCount++;
      if (negativeWords.includes(word)) negativeCount++;
    });

    const sentimentScore = positiveCount - negativeCount;

    // Detect specific emotions
    const emotions = {
      anxiety: ['anxious', 'worried', 'nervous', 'tense', 'panic'],
      sadness: ['sad', 'depressed', 'hopeless', 'grief', 'loss'],
      anger: ['angry', 'frustrated', 'irritated', 'mad', 'furious'],
      fear: ['scared', 'afraid', 'frightened', 'terrified', 'phobia'],
      calm: ['calm', 'peaceful', 'relaxed', 'serene', 'tranquil'],
      positive: ['happy', 'joyful', 'grateful', 'confident', 'hopeful']
    };

    const detectedEmotions: string[] = [];
    Object.entries(emotions).forEach(([emotion, keywords]) => {
      if (keywords.some(keyword => text.toLowerCase().includes(keyword))) {
        detectedEmotions.push(emotion);
      }
    });

    // Overall tone based on sentiment
    let tone = 'Neutral';
    if (sentimentScore > 2) tone = 'Positive';
    else if (sentimentScore > 0) tone = 'Slightly Positive';
    else if (sentimentScore < -2) tone = 'Negative';
    else if (sentimentScore < 0) tone = 'Slightly Negative';

    const emotionString = detectedEmotions.length > 0
      ? ` (${detectedEmotions.join(', ')})`
      : '';

    return tone + emotionString;
  }

  /**
   * Extract EMDR-specific therapeutic insights
   */
  private extractTherapeuticInsights(text: string): string[] {
    const insights: string[] = [];
    const lowerText = text.toLowerCase();

    // Check for processing indicators
    if (lowerText.includes('bilateral') || lowerText.includes('eye movement')) {
      insights.push('Bilateral stimulation was utilized');
    }

    if (/sud.*\d|distress.*\d/.test(lowerText)) {
      const match = lowerText.match(/sud.*?(\d+).*?(\d+)|distress.*?(\d+).*?(\d+)/);
      if (match) {
        insights.push('Distress levels were measured and tracked');
      }
    }

    if (lowerText.includes('safe place') || lowerText.includes('calm place')) {
      insights.push('Safe/calm place exercise was employed');
    }

    if (lowerText.includes('body scan') || lowerText.includes('body sensation')) {
      insights.push('Body awareness techniques were used');
    }

    if (/positive.*cognition|positive.*belief/.test(lowerText)) {
      insights.push('Positive cognitions were installed');
    }

    if (lowerText.includes('resource') && lowerText.includes('install')) {
      insights.push('Resource installation was performed');
    }

    return insights;
  }

  /**
   * Helper functions
   */
  private extractText(input: string | TranscriptSegment[]): string {
    if (typeof input === 'string') return input;
    return input.map(segment => {
      const speaker = segment.speaker ? `${segment.speaker}: ` : '';
      return speaker + segment.text;
    }).join(' ');
  }

  private splitIntoSentences(text: string): string[] {
    // Simple sentence splitting
    return text.match(/[^.!?]+[.!?]+/g) || [text];
  }

  private tokenize(text: string): string[] {
    // Simple word tokenization
    return text.toLowerCase().match(/\b\w+\b/g) || [];
  }

  private getWordFrequency(words: string[]): Record<string, number> {
    const freq: Record<string, number> = {};
    words.forEach(word => {
      freq[word] = (freq[word] || 0) + 1;
    });
    return freq;
  }

  private chunkText(text: string, maxChunkSize: number): string[] {
    const sentences = this.splitIntoSentences(text);
    const chunks: string[] = [];
    let currentChunk = '';

    sentences.forEach(sentence => {
      if ((currentChunk + sentence).length > maxChunkSize && currentChunk) {
        chunks.push(currentChunk.trim());
        currentChunk = sentence;
      } else {
        currentChunk += ' ' + sentence;
      }
    });

    if (currentChunk) chunks.push(currentChunk.trim());
    return chunks;
  }
}

// Export singleton instance
export const localSummarizer = new LocalSummarizer();

// Export types
export type { SummaryResult, TranscriptSegment };