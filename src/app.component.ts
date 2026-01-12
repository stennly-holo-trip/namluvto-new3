import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GeminiService } from './services/gemini.service';
import { Recipe } from './recipe.model';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
})
export class AppComponent {
  private geminiService = inject(GeminiService);

  ingredients = signal('1 cup flour, 2 eggs, 1/2 cup sugar, 1/4 cup milk, chocolate chips');
  restrictions = signal('');
  
  recipe = signal<Recipe | null>(null);
  imageUrl = signal<string | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  updateIngredients(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.ingredients.set(target.value);
  }

  updateRestrictions(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.restrictions.set(target.value);
  }

  async generateRecipe(): Promise<void> {
    if (!this.ingredients() || this.isLoading()) {
      return;
    }

    this.prepareForGeneration();

    try {
      const recipe = await this.getRecipeFromService();
      this.recipe.set(recipe);
      
      const imageUrl = await this.getRecipeImageFromService(recipe.recipeName);
      this.imageUrl.set(imageUrl);

    } catch (e: unknown) {
      this.handleGenerationError(e);
    } finally {
      this.isLoading.set(false);
    }
  }

  private prepareForGeneration(): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.recipe.set(null);
    this.imageUrl.set(null);
  }

  private getRecipeFromService(): Promise<Recipe> {
    return this.geminiService.generateRecipe(this.ingredients(), this.restrictions());
  }
  
  private getRecipeImageFromService(recipeName: string): Promise<string> {
    return this.geminiService.generateRecipeImage(recipeName);
  }

  private handleGenerationError(error: unknown): void {
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred. Please check the console and try again.';
    this.error.set(errorMessage);
    console.error(error);
  }
}
