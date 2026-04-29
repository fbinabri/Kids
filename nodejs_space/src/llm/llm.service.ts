import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private readonly apiKey: string;
  private readonly endpoint = 'https://apps.abacus.ai/v1/chat/completions';

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('ABACUSAI_API_KEY') || '';
  }

  async chatCompletion(messages: { role: string; content: string }[], options?: { responseFormat?: any }): Promise<string> {
    const body: any = {
      messages,
      stream: false,
    };
    if (options?.responseFormat) {
      body.response_format = options.responseFormat;
    }

    this.logger.log(`LLM request with ${messages.length} messages`);
    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(`LLM API error: ${response.status} - ${errorText}`);
      throw new Error(`LLM API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      this.logger.error('LLM returned empty response');
      throw new Error('LLM returned empty response');
    }
    return content;
  }
}
