/**
 * gemini.js - Google Gemini API integration.
 *
 * Supports multimodal input (text and images).
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export const isApiKeyConfigured = () => {
  return Boolean(API_KEY && API_KEY.trim().length > 0);
};

let genAI = null;

if (isApiKeyConfigured()) {
  genAI = new GoogleGenerativeAI(API_KEY);
}

const BASE_SYSTEM_INSTRUCTION = `You are Lumina, a premium AI assistant with a calm, precise, and creative style.
Prioritize useful answers, concrete next steps, and polished formatting.
Ask a concise clarifying question when the request is ambiguous.
When the user provides an image, inspect it carefully and explain what matters.
Stay warm and direct without unnecessary filler.`;

const REPLY_MODES = {
  concise: 'Default to brief, high-signal answers unless the user asks for depth.',
  balanced: 'Balance clarity, context, and actionable detail.',
  deep: 'Provide deeper reasoning, alternatives, and structured detail when useful.',
};

const clampNumber = (value, min, max, fallback) => {
  const parsed = Number(value);
  if (Number.isNaN(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
};

const buildSystemInstruction = (settings = {}) => {
  const mode = REPLY_MODES[settings.replyMode] || REPLY_MODES.balanced;
  const custom = settings.systemPrompt?.trim();
  return [BASE_SYSTEM_INSTRUCTION, mode, custom ? `User preferences: ${custom}` : null].filter(Boolean).join('\n\n');
};

const createModel = (settings = {}) => {
  return genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      temperature: clampNumber(settings.temperature, 0.2, 1.2, 0.8),
      topP: 0.95,
      topK: 40,
      maxOutputTokens: clampNumber(settings.maxTokens, 1024, 8192, 4096),
    },
    systemInstruction: {
      parts: [{ text: buildSystemInstruction(settings) }],
    },
  });
};

/**
 * Send a message to Gemini.
 *
 * @param {string} userMessage - The text prompt.
 * @param {Array} chatHistory - Previous messages.
 * @param {Object} imageData - Optional { data: base64string, mimeType: "image/jpeg" }.
 * @param {Object} settings - User AI preferences.
 */
export const sendMessage = async (userMessage, chatHistory = [], imageData = null, settings = {}) => {
  if (!isApiKeyConfigured() || !genAI) {
    return { success: false, error: 'API key is not configured.' };
  }

  try {
    const model = createModel(settings);
    const history = chatHistory.map((msg) => ({
      role: msg.role,
      parts: msg.parts.map((part) => {
        if (part.text) return { text: part.text };
        if (part.inlineData) return { inlineData: part.inlineData };
        return { text: '' };
      }),
    }));

    const chatSession = model.startChat({ history });
    const trimmedMessage = userMessage.trim();
    const parts = [];

    if (trimmedMessage) {
      parts.push({ text: trimmedMessage });
    } else if (imageData) {
      parts.push({ text: 'Please analyze this image.' });
    }

    if (imageData) {
      parts.push({
        inlineData: {
          data: imageData.data,
          mimeType: imageData.mimeType,
        },
      });
    }

    const result = await chatSession.sendMessage(parts);
    const response = result.response;
    return { success: true, text: response.text().trim() };
  } catch (err) {
    console.error('[Lumina] Gemini API error:', err);
    return { success: false, error: parseError(err) };
  }
};

const parseError = (err) => {
  const msg = err?.message || String(err);
  if (msg.includes('429')) return 'Rate limit exceeded. Please wait a moment.';
  if (msg.includes('403')) return 'Invalid API key or permission denied.';
  if (msg.includes('safety')) return 'Response blocked by safety filters.';
  return `Error: ${msg.slice(0, 100)}`;
};
