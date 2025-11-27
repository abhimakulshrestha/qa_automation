import { GoogleGenAI, Type } from "@google/genai";
import { DocumentFile, TestCase } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Using gemini-3-pro-preview for complex reasoning tasks as per instructions
const MODEL_NAME = 'gemini-3-pro-preview';

export const generateTestCases = async (
  documents: DocumentFile[],
  html: DocumentFile,
  userPrompt: string
): Promise<TestCase[]> => {
  if (!apiKey) throw new Error("API Key is missing");

  const docsContext = documents.map(d => `Document: ${d.name}\nContent:\n${d.content}`).join('\n\n');
  const htmlContext = `Target HTML File: ${html.name}\nContent:\n${html.content}`;

  const fullPrompt = `
    You are an expert QA Automation Engineer.
    Your task is to generate a comprehensive test plan based STRICTLY on the provided support documentation and the target HTML structure.
    Do not hallucinate features not present in the documents or HTML.

    User Request: "${userPrompt}"

    Input Context:
    ${docsContext}

    ${htmlContext}

    Output Format:
    Return a JSON object with a single key "testCases" which is an array of objects.
    Each object must have:
    - "id": string (e.g., TC-001)
    - "feature": string
    - "scenario": string
    - "expectedResult": string
    - "groundedIn": string (Name of the source document referencing this rule)
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: fullPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            testCases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  feature: { type: Type.STRING },
                  scenario: { type: Type.STRING },
                  expectedResult: { type: Type.STRING },
                  groundedIn: { type: Type.STRING },
                },
                required: ["id", "feature", "scenario", "expectedResult", "groundedIn"]
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    // Ensure we only parse valid JSON
    let jsonStr = text.trim();
    if (jsonStr.startsWith("```json")) {
        jsonStr = jsonStr.replace(/^```json\s*/, "").replace(/```$/, "");
    } else if (jsonStr.startsWith("```")) {
        jsonStr = jsonStr.replace(/^```\s*/, "").replace(/```$/, "");
    }

    const data = JSON.parse(jsonStr);
    return data.testCases || [];
  } catch (error) {
    console.error("Error generating test cases:", error);
    throw error;
  }
};

export const generateSeleniumScript = async (
  testCase: TestCase,
  html: DocumentFile,
  documents: DocumentFile[]
): Promise<string> => {
  if (!apiKey) throw new Error("API Key is missing");

  const docsContext = documents.map(d => `Document: ${d.name}\nContent:\n${d.content}`).join('\n\n');
  const fullPrompt = `
    You are a Selenium (Python) Expert.
    Generate a robust, runnable Python Selenium script for the following test case.
    
    Test Case Details:
    ID: ${testCase.id}
    Feature: ${testCase.feature}
    Scenario: ${testCase.scenario}
    Expected Result: ${testCase.expectedResult}
    
    Target HTML Content:
    ${html.content}

    Relevant Documentation Context:
    ${docsContext}

    Requirements:
    1. Use python selenium webdriver.
    2. Use appropriate selectors (ID, Name, CSS, XPath) based on the ACTUAL HTML provided.
    3. Include assertions to verify the Expected Result.
    4. Include setup (driver initialization) and teardown (driver.quit) in a robust way (e.g., try/finally or pytest fixtures if appropriate, but keep it a standalone runnable script for simplicity).
    5. Return ONLY the python code. Do not include markdown backticks or explanations outside the code.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: fullPrompt,
      config: {
        // Standard generation configuration
        temperature: 0.2
      }
    });

    let text = response.text || "";
    
    // Robustly extract code block if present
    const codeBlockMatch = text.match(/```(?:python)?\s*([\s\S]*?)\s*```/);
    if (codeBlockMatch) {
        text = codeBlockMatch[1];
    } else {
        // Fallback cleanup
        text = text.replace(/^```python\s*/, '').replace(/^```\s*/, '').replace(/```$/, '');
    }

    return text.trim();
  } catch (error) {
    console.error("Error generating script:", error);
    throw error;
  }
};