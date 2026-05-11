import { GoogleGenAI, Type } from "@google/genai";

let genAI: GoogleGenAI | null = null;

function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '' || apiKey === 'undefined') {
    console.warn("GEMINI_API_KEY is missing or invalid. Using MOCK mode for preview.");
    return null;
  }
  if (!genAI) {
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
}

export async function performOCR(base64Image: string) {
  const ai = getAI();
  if (!ai) {
    // Return mock OCR text if no API key
    return "这是一段模拟识别的题目文本：已知函数 $f(x) = x^2 + 2x + 1$，求 $f(1)$ 的值。\n选项：A. 1  B. 2  C. 4  D. 0";
  }
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    你是一个专业的学科题目识别助手。请识别图中题目内容。
    要求：
    1. 提取所有可见文本，包括题目主干、选项。
    2. 数学公式请使用 LaTeX 格式（用 $ 包裹）。
    3. 清晰区分题干和选项。
    4. 如果图中包含解题过程或用户答案，也请一并提取并标注为“原答案”。
    直接返回识别后的文本内容。
  `;

  const imagePart = {
    inlineData: {
      mimeType: "image/jpeg",
      data: base64Image.split(",")[1],
    },
  };

  const response = await ai.models.generateContent({
    model,
    contents: { parts: [imagePart, { text: prompt }] },
  });

  return response.text;
}

export async function generateMistakeAnalysis(mistakeText: string) {
  const ai = getAI();
  if (!ai) {
    // Return mock analysis if no API key
    return {
      knowledgePoint: "二元一次方程组",
      subject: "数学",
      originalAnswer: "4",
      originalAnalysis: "这是一个代数式的代入求值。代入 x=1 即可得到结果。",
      variants: [
        {
          question: "已知函数 $g(x) = 2x^2 - x + 3$，求 $g(2)$ 的值。",
          answer: "9",
          analysis: "将 x=2 代入解析式：$2(2)^2 - 2 + 3 = 8 - 2 + 3 = 9$。"
        },
        {
          question: "如果 $y = 3x + 5$ 且 $x = -1$，则 $y$ 的值是多少？",
          answer: "2",
          analysis: "直接代入 $x=-1$ 到方程中，$y = 3(-1) + 5 = -3 + 5 = 2$。"
        },
        {
          question: "计算 $x^2 - 4$ 当 $x=3$ 时。 ",
          answer: "5",
          analysis: "代入 $x=3$ 得 $3^2 - 4 = 9 - 4 = 5$。"
        }
      ]
    };
  }
  const model = "gemini-3-flash-preview";

  const prompt = `
    基于以下错题内容，请完成：
    1. 判断其核心知识点（例如“一元二次方程根的判别式”）。
    2. 判断所属学科（仅限：语文、数学、英语、物理、化学、生物、历史、地理、政治。如果不确定，请返回“综合”）。
    3. 生成 3 道举一反三的相似变式题目。
    4. 每道题（包括原错题本身和 3 道变式题）都请附带正确答案和侧重易错点的解析。
    
    错题内容：
    ${mistakeText}
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          knowledgePoint: { type: Type.STRING },
          subject: { type: Type.STRING, description: "判定后的学科名称" },
          originalAnswer: { type: Type.STRING, description: "原错题的正确答案" },
          originalAnalysis: { type: Type.STRING, description: "原错题的易错点解析" },
          variants: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "包含题干和选项的完整题目，数学公式用 LaTeX $ 分隔" },
                answer: { type: Type.STRING, description: "正确答案" },
                analysis: { type: Type.STRING, description: "侧重易错点的解析" }
              },
              required: ["question", "answer", "analysis"]
            }
          }
        },
        required: ["knowledgePoint", "subject", "originalAnswer", "originalAnalysis", "variants"]
      }
    }
  });

  if (!response.text) throw new Error("Failed to generate response");
  return JSON.parse(response.text);
}
