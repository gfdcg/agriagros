import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class AiService {
  private readonly pythonApiUrl = 'http://localhost:8000/predict';

  constructor(private prisma: PrismaService) {}

  /**
   * Main chat method for the custom Agent
   */
  async chat(message: string, history: any[] = []) {
    try {
      console.log(`[Agri-Agent] Calling custom DL model for: ${message}`);
      
      // 1. Détection de suite de conversation ou de mise à jour de surface
      const input = message.toLowerCase();
      const isProductFollowUp = input.includes('produit');
      const isSurfaceUpdate = /\b\d+(?:[.,]\d+)?\s*(ha|hectare|hectares|m2|m²)\b/.test(input);
      
      // Liste simplifiée des cultures pour détecter l'auto-suffisance
      const crops = ['ble', 'blé', 'tomate', 'mais', 'maïs', 'olivier', 'oranger', 'vigne', 'safran', 'avocat', 'cactus'];
      const hasCrop = crops.some(crop => input.includes(crop));
      
      // Si le message a déjà tout (surface + culture), on ne fusionne PAS avec l'historique
      const isSelfSufficient = isSurfaceUpdate && hasCrop;
      const isFollowUp = !isSelfSufficient && (isProductFollowUp || isSurfaceUpdate) && history.length > 0;
      
      let targetMessage = message;
      
      // Si c'est une suite incomplète, on fusionne avec le contexte précédent
      if (isFollowUp && history.length >= 2) {
          const lastUserMsg = [...history].reverse().find(h => h.role === 'user' && h.content.length > 15);
          if (lastUserMsg) {
             if (isSurfaceUpdate) {
                targetMessage = lastUserMsg.content + " " + message;
             } else {
                targetMessage = lastUserMsg.content;
             }
          }
      }

      // 2. Appeler l'Agent Deep Learning local en Python
      const response = await axios.post(this.pythonApiUrl, { message: targetMessage });
      const { label, solution, search_term } = response.data;

      // 3. Utiliser l'outil de recherche interne pour trouver des produits
      let productRecommendations = '';
      if (search_term) {
        const products = await this.searchProducts(search_term, targetMessage);
        if (products.length > 0) {
          productRecommendations = '\n\n3. Produits recommandés :\n' + 
            products.map(p => `- [id:${p.id}] ${p.name}`).join('\n');
        } else {
          productRecommendations = '\n\n3. Produits recommandés :\n- Je n\'ai pas trouvé d\'articles correspondants dans la boutique pour le moment.';
        }
      }

      // 3. Formater la réponse finale selon le cahier des charges
      const finalText = `1. Problème détecté : ${label}\n\n2. Solution proposée : ${solution}${productRecommendations}`;

      return {
        text: finalText,
      };
    } catch (error) {
      console.error('AI Agent Error (Local):', error);
      throw new InternalServerErrorException('Erreur de communication avec l\'agent IA local. Vérifiez que le service Python est lancé.');
    }
  }


  /**
   * Extrait les termes pertinents d'une phrase
   */
  private extractTerms(query: string): string[] {
    const stopwords = ['et', 'de', 'du', 'des', 'le', 'la', 'les', 'un', 'une', 'pour', 'dans', 'sur', 'avec', 'sans', 'que', 'qui', 'quoi', 'comment', 'besoin', 'oui', 'non', 'ici', 'est', 'sont', 'pas', 'plus', 'tres', 'ont', 'aux', 'ai', 'mon', 'ma', 'mes', 'faut', 'veux', 'voudrais'];
    return query.split(/[\s',!?àäâéèêëîïôùûüç]+/)
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 2 && !stopwords.includes(t));
  }

  /**
   * Algorithme de Levenshtein - calcule la "distance" entre 2 mots
   * Distance 0 = identique, Distance 1 = 1 lettre de différence, etc.
   */
  private levenshteinDistance(a: string, b: string): number {
    const m = a.length, n = b.length;
    const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
      Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
    );
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        dp[i][j] = a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[m][n];
  }

  /**
   * Vérifie si un mot de l'utilisateur correspond à un mot du produit
   * (exact OU avec une faute de frappe tolérable)
   */
  private fuzzyMatch(userWord: string, productWord: string): number {
    // Correspondance exacte partielle (CONTAINS) → score maximum
    if (productWord.includes(userWord) || userWord.includes(productWord)) return 10;
    
    // Distance de Levenshtein pour tolérer les fautes de frappe
    const dist = this.levenshteinDistance(userWord, productWord);
    const maxLen = Math.max(userWord.length, productWord.length);
    
    // Tolérance : distance 1 si mot court, distance 2 si mot long
    const tolerance = maxLen <= 5 ? 1 : 2;
    if (dist <= tolerance) return Math.max(1, 8 - dist * 3); // Score dégressif
    
    return 0;
  }

  /**
   * Tool: Actual database search with fuzzy matching
   */
  private async searchProducts(categoryQuery: string, userQuery: string) {
    const categoryTerms = this.extractTerms(categoryQuery);
    const userTerms = this.extractTerms(userQuery);

    if (categoryTerms.length === 0 && userTerms.length === 0) return [];

    // 1. Récupérer TOUS les produits actifs (la magie se passe côté Node.js)
    const allProducts = await this.prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, description: true, pricePerUnit: true },
    });

    // 2. Pour chaque produit, calculer un score de pertinence
    const scoredProducts = allProducts.map(product => {
      let score = 0;
      const productWords = this.extractTerms(product.name + ' ' + (product.description || ''));

      // Score pour les mots-clés de catégorie (moins importants)
      categoryTerms.forEach(catTerm => {
        productWords.forEach(productWord => {
          const s = this.fuzzyMatch(catTerm, productWord);
          if (s > 0) score += Math.floor(s * 0.4); // Poids réduit x0.4
        });
      });

      // Score PRIORITAIRE pour les mots tapés par l'utilisateur
      userTerms.forEach(userTerm => {
        productWords.forEach(productWord => {
          const s = this.fuzzyMatch(userTerm, productWord);
          if (s > 0) score += s; // Poids plein
        });
      });

      return { ...product, score };
    }).filter(p => p.score > 0);

    // 3. Trier par score et garder le top 3
    return scoredProducts
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(p => ({ id: p.id, name: p.name, pricePerUnit: p.pricePerUnit }));
  }
}
