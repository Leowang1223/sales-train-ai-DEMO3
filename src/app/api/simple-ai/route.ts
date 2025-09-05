import { NextRequest, NextResponse } from 'next/server';
import { openaiClient } from '../../../libs/openai';

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt) {
      return NextResponse.json(
        { success: false, error: 'Prompt is required' },
        { status: 400 }
      );
    }

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1000
    });

    const aiResponse = response.choices[0]?.message?.content || 'No response generated';

    return NextResponse.json({
      success: true,
      response: aiResponse,
      usage: response.usage
    });

  } catch (error: any) {
    console.error('Simple AI API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Unknown error',
        response: 'Sorry, there was a problem with the AI service.'
      },
      { status: 500 }
    );
  }
}
