import { GoogleGenAI } from "@google/genai";
import { ProductType } from "../types";

// Helper to clean base64 string
const cleanBase64 = (base64: string) => {
  return base64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
};

const getMimeType = (base64: string) => {
  const match = base64.match(/^data:image\/(png|jpeg|jpg|webp);base64,/);
  return match ? `image/${match[1]}` : 'image/png';
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash-image';

export const generateProductMockup = async (
  logoBase64: string,
  productType: ProductType,
  color: string
): Promise<string> => {
  
  const prompt = `Create a high-quality, photorealistic product shot of a ${color} ${productType}. 
  The product should clearly feature the logo provided in the input image. 
  The logo should be placed naturally on the product (e.g., on the chest for apparel, side for mugs).
  Lighting should be professional studio lighting. Background should be neutral or lifestyle appropriate.`;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            text: prompt
          },
          {
            inlineData: {
              mimeType: getMimeType(logoBase64),
              data: cleanBase64(logoBase64)
            }
          }
        ]
      }
    });

    // Extract image from response
    // Gemini 2.5 Flash Image returns the image in the parts
    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error("No content generated");

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Mockup generation failed:", error);
    throw error;
  }
};

export const editMockupImage = async (
  imageBase64: string,
  instruction: string
): Promise<string> => {
  
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            text: instruction
          },
          {
            inlineData: {
              mimeType: getMimeType(imageBase64),
              data: cleanBase64(imageBase64)
            }
          }
        ]
      }
    });

    const parts = response.candidates?.[0]?.content?.parts;
    if (!parts) throw new Error("No content generated");

    for (const part of parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Image editing failed:", error);
    throw error;
  }
};