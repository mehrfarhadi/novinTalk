import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const response = await fetch('https://api.notion.com/v1/databases/89e2adf97d254f2699917369c7f67ff8/query', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer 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',
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json({ error: error.message }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
} 