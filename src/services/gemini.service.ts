import { Injectable } from '@angular/core';
import { GoogleGenAI, Type } from "@google/genai";
import { Recipe } from '../recipe.model';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // IMPORTANT: This relies on the environment variable being set where the app is running.
    if (!process.env.API_KEY) {
      throw new Error("API_KEY environment variable not set.");
    }
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateRecipe(ingredients: string, restrictions: string): Promise<Recipe> {
    const prompt = `Create a delicious recipe using the following ingredients: ${ingredients}. Dietary restrictions: ${restrictions || 'none'}. Provide a creative name, a short description, a list of ingredients with quantities, and step-by-step instructions.`;
    
    const recipeSchema = {
      type: Type.OBJECT,
      properties: {
        recipeName: { type: Type.STRING, description: 'Creative name of the recipe.' },
        description: { type: Type.STRING, description: 'A short, enticing description of the dish.' },
        ingredients: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'A list of ingredients with their quantities.'
        },
        instructions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Numbered, step-by-step cooking instructions.'
        }
      },
      required: ['recipeName', 'description', 'ingredients', 'instructions']
    };

    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are a world-class chef who creates delicious, easy-to-follow recipes.",
          responseMimeType: "application/json",
          responseSchema: recipeSchema,
        },
      });
      const jsonText = response.text.trim();
      return JSON.parse(jsonText) as Recipe;
    } catch (error) {
      console.error('Error generating recipe:', error);
      throw new Error('Failed to generate recipe from AI.');
    }
  }

  async generateRecipeImage(recipeName: string): Promise<string> {
    const prompt = `Professional, vibrant food photography of ${recipeName}. The dish should look delicious and be presented on a clean, modern plate. Natural lighting, high detail, appetizing.`;

    try {
      const response = await this.ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
      });
      
      if (response.generatedImages && response.generatedImages.length > 0) {
        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/jpeg;base64,${base64ImageBytes}`;
      } else {
        throw new Error('No image was generated.');
      }
    } catch (error) {
      console.error('Error generating image:', error);
      throw new Error('Failed to generate image from AI.');
    }
  }
}
