import { NextResponse } from 'next/server';
import { notion, databaseId } from '@/lib/notion';

export async function GET() {
  try {
    const response = await notion.databases.query({
      database_id: databaseId,
      sorts: [
        {
          property: "Created time",
          direction: "descending",
        },
      ],
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching data from Notion:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data from Notion' },
      { status: 500 }
    );
  }
} 