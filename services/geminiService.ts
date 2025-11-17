
import { GoogleGenAI, Type } from "@google/genai";
import { CartItem, ProductSuggestion } from '../types';

export const fetchProductSuggestions = async (cartItems: CartItem[]): Promise<ProductSuggestion[]> => {
  if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
    return [];
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const productNames = cartItems.map(item => item.name).join(', ');

  const prompt = `Baseado nos seguintes itens em um carrinho de supermercado (${productNames}), sugira 3 outros produtos que combinem bem. Forneça uma breve razão para cada sugestão.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productName: {
                    type: Type.STRING,
                    description: "O nome do produto sugerido."
                  },
                  reason: {
                    type: Type.STRING,
                    description: "Uma breve justificativa para a sugestão."
                  }
                },
                required: ["productName", "reason"]
              }
            }
          }
        },
      },
    });

    const jsonString = response.text;
    const parsedResponse = JSON.parse(jsonString);
    return parsedResponse.suggestions || [];
  } catch (error) {
    console.error("Error fetching product suggestions:", error);
    return [];
  }
};
