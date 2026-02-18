import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-3-flash-preview';

export const generateProductDescription = async (productName: string, category: string): Promise<string> => {
  try {
    const prompt = `
      أنت خبير تسويق في متجر أحذية رياضي (Sneakers).
      اكتب وصفًا قصيرًا وجذابًا جدًا (حوالي 20 كلمة) باللغة العربية لهذا المنتج:
      الاسم: ${productName}
      التصنيف: ${category}
      
      الأسلوب: حماسي، فخم.
      الناتج يجب أن يكون نصًا فقط.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text?.trim() || "لا يوجد وصف متاح.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "حذاء رياضي عصري بتصميم مريح وجذاب.";
  }
};

export const generateImagePrompt = async (productName: string): Promise<string> => {
    try {
      const prompt = `
        Create a very short, specific English image prompt for an AI image generator for this sneaker: "${productName}".
        Focus on visual details.
        Example output: "Nike Air Jordan 1 High red and black, studio lighting, 4k product photography"
        Output ONLY the English prompt.
      `;
  
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
      });
  
      return response.text?.trim() || `${productName} sneaker product photography`;
    } catch (error) {
      return `${productName} sneaker studio lighting`;
    }
  };