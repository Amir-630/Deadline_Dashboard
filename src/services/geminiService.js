/**
 * Gemini API Service
 * Handles communication with Google's Gemini API for generating work plans
 */

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL = "gemini-2.5-flash-preview-05-20";

export const generateWorkPlan = async (task, apiKey, extractedText = null) => {
  if (!apiKey) {
    throw new Error("API key not configured. Set VITE_GEMINI_API_KEY in .env.local");
  }

  // System instruction for the AI
  const systemPrompt = `You are an expert academic advisor. Your job is to decompose a student's task into a clear, actionable list of sub-tasks.
Respond ONLY with a valid JSON array of objects with this exact format:
[
  { "title": "Sub-task 1", "isComplete": false },
  { "title": "Sub-task 2", "isComplete": false }
]
Each "title" should be a concise action item. Set "isComplete" to false.`;

  // User query
  const dueDate = task.dueDate?.toDate ? task.dueDate.toDate() : (task.dueDate ? new Date(task.dueDate) : new Date());
  
  let userQuery = `${systemPrompt}

Break down the following academic task:
- Task: ${task.title}
- Course: ${task.course}
- Due Date: ${dueDate.toLocaleDateString()}
- Type: ${task.type}
- Priority: ${task.priority}
- Notes: ${task.notes || 'None'}`;

  // Add extracted text from document if available
  if (extractedText && extractedText.trim().length > 0) {
    userQuery += `\n\nProject Description Document:\n${extractedText}\n\nUse the information from the project description document above to create more detailed and accurate sub-tasks.`;
  }

  try {
    const apiUrl = `${BASE_URL}/${MODEL}:generateContent?key=${apiKey}`;

    const payload = {
      contents: [
        {
          role: "user",
          parts: [
            {
              text: userQuery
            }
          ]
        }
      ]
    };

    // Exponential backoff retry logic
    let response;
    let retries = 0;
    const maxRetries = 3;
    let delay = 1000;

    while (retries < maxRetries) {
      response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        break; // Success
      }

      if (response.status === 429 || response.status >= 500) {
        retries++;
        if (retries < maxRetries) {
          console.warn(`API call failed with status ${response.status}. Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2;
        }
      } else {
        const errorText = await response.text();
        throw new Error(`API request failed with status ${response.status}: ${errorText}`);
      }
    }

    if (!response.ok) {
      throw new Error(`API request failed after ${maxRetries} retries.`);
    }

    const result = await response.json();
    
    // Check for API errors in response
    if (result.error) {
      throw new Error(result.error.message || 'API returned an error');
    }
    
    const generatedText = result.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!generatedText) {
      throw new Error("Invalid response structure from AI.");
    }
    
    // Try to extract JSON from the response (it might be wrapped in markdown code blocks)
    let parsedTasks;
    try {
      parsedTasks = JSON.parse(generatedText);
    } catch {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = generatedText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        parsedTasks = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Could not parse AI response as JSON");
      }
    }
    
    // Validate the parsed tasks structure
    if (!Array.isArray(parsedTasks)) {
      throw new Error("AI response is not an array of tasks");
    }

    // Validate each task has required fields
    const validatedTasks = parsedTasks.map(task => ({
      title: task.title || 'Untitled task',
      isComplete: task.isComplete === true
    }));

    return validatedTasks;
  } catch (error) {
    console.error("Error generating work plan:", error);
    throw error;
  }
};
