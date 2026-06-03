import type { ChatMessage } from '@freellmapi/shared/types.js';
import { contentToString } from './content.js';

// Token估算配置 - 不同平台的字符与Token转换系数
// 这些系数基于各平台Tokenizer的实际表现
const TOKENIZER_CONFIG: Record<string, { charsPerToken: number; overheadPerMessage: number; overheadPerToolCall: number }> = {
  // OpenAI GPT系列使用的Byte Pair Encoding
  openai: { charsPerToken: 3.5, overheadPerMessage: 3, overheadPerToolCall: 10 },
  
  // Claude使用SentencePiece
  anthropic: { charsPerToken: 3.8, overheadPerMessage: 4, overheadPerToolCall: 12 },
  
  // Google Gemini使用SentencePiece
  google: { charsPerToken: 3.6, overheadPerMessage: 3, overheadPerToolCall: 11 },
  
  // Groq使用的Tokenizer
  groq: { charsPerToken: 3.5, overheadPerMessage: 3, overheadPerToolCall: 10 },
  
  // NVIDIA使用的Tokenizer
  nvidia: { charsPerToken: 3.5, overheadPerMessage: 3, overheadPerToolCall: 10 },
  
  // Default fallback
  default: { charsPerToken: 3.5, overheadPerMessage: 3, overheadPerToolCall: 10 },
};

// 根据平台获取Token估算配置
function getTokenizerConfig(platform: string): typeof TOKENIZER_CONFIG[string] {
  return TOKENIZER_CONFIG[platform.toLowerCase()] || TOKENIZER_CONFIG.default;
}

// 估算单个消息的Token数
function estimateMessageTokens(
  message: ChatMessage,
  config: typeof TOKENIZER_CONFIG[string]
): number {
  let tokens = config.overheadPerMessage; // 消息结构开销（角色标签等）
  
  // 估算内容Token
  const text = contentToString(message.content);
  tokens += Math.ceil(text.length / config.charsPerToken);
  
  // 估算工具调用开销
  if (message.tool_calls && message.tool_calls.length > 0) {
    tokens += message.tool_calls.length * config.overheadPerToolCall;
    
    // 工具调用参数也会消耗Token
    for (const toolCall of message.tool_calls) {
      if (toolCall.function?.arguments) {
        tokens += Math.ceil(JSON.stringify(toolCall.function.arguments).length / config.charsPerToken);
      }
    }
  }
  
  // 工具响应内容开销
  if (message.role === 'tool' && message.tool_call_id) {
    tokens += 5; // tool_call_id的开销
  }
  
  return tokens;
}

// 估算完整对话的Token数
export function estimateTokens(
  messages: ChatMessage[],
  platform: string | null = null
): number {
  // 如果没有指定平台，使用最保守的估算（最小的charsPerToken）
  const config = platform ? getTokenizerConfig(platform) : { charsPerToken: 3.0, overheadPerMessage: 4, overheadPerToolCall: 12 };
  
  let totalTokens = 0;
  
  for (const message of messages) {
    totalTokens += estimateMessageTokens(message, config);
  }
  
  // 添加系统级开销（协议格式等）
  totalTokens += 5;
  
  return totalTokens;
}

// 根据目标模型估算Token数（使用模型所属平台的Tokenizer配置）
export function estimateTokensForModel(
  messages: ChatMessage[],
  platform: string
): number {
  return estimateTokens(messages, platform);
}

// 安全估算 - 使用最保守的系数确保不会低估
export function estimateTokensSafely(messages: ChatMessage[]): number {
  // 使用最保守的估算（最小的charsPerToken = 3.0）
  return estimateTokens(messages, null);
}