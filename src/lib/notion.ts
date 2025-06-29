import { Client } from "@notionhq/client";

if (!process.env.NOTION_API_KEY) {
  throw new Error("NOTION_API_KEY is not defined");
}

if (!process.env.NOTION_DATABASE_ID) {
  throw new Error("NOTION_DATABASE_ID is not defined");
}

export const notion = new Client({
  auth: process.env.NOTION_API_KEY,
  timeoutMs: 30000,
});

export const databaseId = process.env.NOTION_DATABASE_ID;

// تبدیل داده‌های Notion به فرمت مورد نظر
export function formatSampleData(page: any) {
  const properties = page.properties;
  return {
    id: page.id,
    persianDate: properties["Persian Date"]?.date?.start || "",
    flavours: properties.Flavours?.relation?.[0]?.id || "",
    flName: properties["FL NAME"]?.rich_text?.[0]?.plain_text || "",
    company: properties.Company?.relation?.[0]?.id || "",
    application: properties.Application?.rich_text?.[0]?.plain_text || "",
    form: properties.Form?.rich_text?.[0]?.plain_text || "",
    quantity: properties["Quantity(gr)"]?.number || 0,
    dosage: properties.Dosage?.rich_text?.[0]?.plain_text || "",
    image: properties.Image?.files?.[0]?.file?.url || "",
    result: properties.Resualt?.select?.name || "Not Defined",
    date: properties.Date?.date?.start || "",
    location: properties.Location?.multi_select?.map((item: any) => item.name) || [],
    createdAt: page.created_time,
    updatedAt: page.last_edited_time,
  };
}

// دریافت همه نمونه‌ها
export async function getAllSamples() {
  try {
    const response = await notion.databases.query({
      database_id: databaseId,
      sorts: [
        {
          property: "Date",
          direction: "descending",
        },
      ],
    });

    return response.results.map(formatSampleData);
  } catch (error) {
    console.error("Error fetching samples from Notion:", error);
    throw error;
  }
}

// ایجاد نمونه جدید
export async function createSample(data: {
  persianDate: string;
  flavours: string;
  flName: string;
  company: string;
  application: string;
  form: string;
  quantity: number;
  dosage: string;
  image?: string;
  result: "Not Defined" | "Failed" | "Need Review" | "Passed";
  date: string;
  location: string[];
}) {
  try {
    const response = await notion.pages.create({
      parent: {
        database_id: databaseId,
      },
      properties: {
        "Persian Date": {
          date: {
            start: data.persianDate,
          },
        },
        Flavours: {
          relation: [
            {
              id: data.flavours,
            },
          ],
        },
        "FL NAME": {
          rich_text: [
            {
              text: {
                content: data.flName,
              },
            },
          ],
        },
        Company: {
          relation: [
            {
              id: data.company,
            },
          ],
        },
        Application: {
          rich_text: [
            {
              text: {
                content: data.application,
              },
            },
          ],
        },
        Form: {
          rich_text: [
            {
              text: {
                content: data.form,
              },
            },
          ],
        },
        "Quantity(gr)": {
          number: data.quantity,
        },
        Dosage: {
          rich_text: [
            {
              text: {
                content: data.dosage,
              },
            },
          ],
        },
        Image: data.image
          ? {
              files: [
                {
                  type: "external",
                  name: "Image",
                  external: {
                    url: data.image,
                  },
                },
              ],
            }
          : undefined,
        Resualt: {
          select: {
            name: data.result,
          },
        },
        Date: {
          date: {
            start: data.date,
          },
        },
        Location: {
          multi_select: data.location.map((item) => ({
            name: item,
          })),
        },
      },
    });

    return formatSampleData(response);
  } catch (error) {
    console.error("Error creating sample in Notion:", error);
    throw error;
  }
}

// بروزرسانی نمونه
export async function updateSample(
  id: string,
  data: Partial<{
    persianDate: string;
    flavours: string;
    flName: string;
    company: string;
    application: string;
    form: string;
    quantity: number;
    dosage: string;
    image?: string;
    result: "Not Defined" | "Failed" | "Need Review" | "Passed";
    date: string;
    location: string[];
  }>
) {
  try {
    const properties: any = {};

    if (data.persianDate) {
      properties["Persian Date"] = {
        date: {
          start: data.persianDate,
        },
      };
    }

    if (data.flavours) {
      properties.Flavours = {
        relation: [
          {
            id: data.flavours,
          },
        ],
      };
    }

    if (data.flName) {
      properties["FL NAME"] = {
        rich_text: [
          {
            text: {
              content: data.flName,
            },
          },
        ],
      };
    }

    if (data.company) {
      properties.Company = {
        relation: [
          {
            id: data.company,
          },
        ],
      };
    }

    if (data.application) {
      properties.Application = {
        rich_text: [
          {
            text: {
              content: data.application,
            },
          },
        ],
      };
    }

    if (data.form) {
      properties.Form = {
        rich_text: [
          {
            text: {
              content: data.form,
            },
          },
        ],
      };
    }

    if (data.quantity !== undefined) {
      properties["Quantity(gr)"] = {
        number: data.quantity,
      };
    }

    if (data.dosage) {
      properties.Dosage = {
        rich_text: [
          {
            text: {
              content: data.dosage,
            },
          },
        ],
      };
    }

    if (data.image) {
      properties.Image = {
        files: [
          {
            type: "external",
            name: "Image",
            external: {
              url: data.image,
            },
          },
        ],
      };
    }

    if (data.result) {
      properties.Resualt = {
        select: {
          name: data.result,
        },
      };
    }

    if (data.date) {
      properties.Date = {
        date: {
          start: data.date,
        },
      };
    }

    if (data.location) {
      properties.Location = {
        multi_select: data.location.map((item) => ({
          name: item,
        })),
      };
    }

    const response = await notion.pages.update({
      page_id: id,
      properties,
    });

    return formatSampleData(response);
  } catch (error) {
    console.error("Error updating sample in Notion:", error);
    throw error;
  }
}

// حذف نمونه
export async function deleteSample(id: string) {
  try {
    await notion.pages.update({
      page_id: id,
      archived: true,
    });

    return true;
  } catch (error) {
    console.error("Error deleting sample in Notion:", error);
    throw error;
  }
}

// تابع تست اتصال
export async function testConnection() {
  try {
    console.log("Testing connection to Notion API...");
    const response = await notion.databases.retrieve({
      database_id: databaseId,
    });
    console.log("Successfully connected to Notion API");
    return true;
  } catch (error: any) {
    console.error("Failed to connect to Notion API:", error);
    if (error.code === 'unauthorized') {
      console.error("API Key is invalid or not authorized. Please check your Notion integration settings.");
    }
    return false;
  }
}

export async function getCompanies() {
  try {
    // اول تست اتصال انجام می‌دهیم
    const isConnected = await testConnection();
    if (!isConnected) {
      throw new Error("Failed to connect to Notion API");
    }

    console.log("Fetching companies from Notion...");
    const response = await notion.databases.query({
      database_id: databaseId,
      sorts: [
        {
          timestamp: "created_time",
          direction: "descending",
        },
      ],
    });

    console.log("Successfully fetched companies");
    return response.results;
  } catch (error: any) {
    console.error("Error fetching companies:", error);
    throw error;
  }
} 