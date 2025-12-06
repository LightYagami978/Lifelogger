import { GoogleGenAI } from "@google/genai";
import { LogEntry, Activity, SubActivity } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateInsights = async (
  logs: LogEntry[],
  activities: Activity[],
  subActivities: SubActivity[]
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key not found. Please configure the environment.";
  }

  // Prepare a summary of data for the AI
  const recentLogs = logs.sort((a, b) => b.startTime - a.startTime).slice(0, 50);
  
  const activityMap = new Map(activities.map(a => [a.id, a.name]));
  const subActivityMap = new Map(subActivities.map(s => [s.id, s.name]));

  const summaryData = recentLogs.map(log => ({
    date: new Date(log.startTime).toLocaleDateString(),
    activity: activityMap.get(log.activityId) || 'Unknown',
    subActivity: subActivityMap.get(log.subActivityId) || 'Unknown',
    durationMinutes: Math.round(log.durationSeconds / 60),
    count: log.count,
    notes: log.notes
  }));

  const prompt = `
    Analyze the following recent activity logs for a user using a habit tracking app.
    Data: ${JSON.stringify(summaryData)}
    
    Please provide:
    1. A brief encouraging summary of their recent efforts.
    2. Two specific insights or patterns you notice (e.g., "You tend to study more on weekends").
    3. One quick suggestion for improvement or consistency.
    
    Keep the tone friendly, concise, and motivational. Use markdown for formatting.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Could not generate insights at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I encountered an error while analyzing your data.";
  }
};
