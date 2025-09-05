import { NextRequest, NextResponse } from 'next/server';
import { OPENAI_CONFIG } from '@/libs/openai';

export async function GET() {
  try {
    const configInfo = OPENAI_CONFIG.getConfigInfo();
    
    return NextResponse.json({
      success: true,
      configured: OPENAI_CONFIG.isConfigured(),
      config: {
        hasApiKey: configInfo.hasApiKey,
        apiKeyLength: configInfo.apiKeyLength,
        model: configInfo.model,
        envKeys: configInfo.envKeys
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      configured: false
    }, { status: 500 });
  }
}
