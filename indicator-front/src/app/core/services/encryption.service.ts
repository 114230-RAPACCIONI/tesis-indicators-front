import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EncryptionService {
  private readonly key = 'indicator-system-2024'; // Clave de encriptación

  /**
   * Encripta un ID numérico
   */
  encryptId(id: number): string {
    const idString = id.toString();
    const encrypted = btoa(idString + this.key);
    return encrypted;
  }

  /**
   * Desencripta un ID encriptado
   */
  decryptId(encryptedId: string): number {
    try {
      const decrypted = atob(encryptedId);
      const idString = decrypted.replace(this.key, '');
      return parseInt(idString, 10);
    } catch (error) {
      console.error('Error al desencriptar ID:', error);
      return 0;
    }
  }

  /**
   * Verifica si un string es un ID encriptado válido
   */
  isValidEncryptedId(encryptedId: string): boolean {
    try {
      const decrypted = atob(encryptedId);
      return decrypted.includes(this.key);
    } catch {
      return false;
    }
  }

  /**
   * Encripta múltiples IDs
   */
  encryptIds(ids: number[]): string[] {
    return ids.map(id => this.encryptId(id));
  }

  /**
   * Desencripta múltiples IDs
   */
  decryptIds(encryptedIds: string[]): number[] {
    return encryptedIds.map(id => this.decryptId(id));
  }
} 