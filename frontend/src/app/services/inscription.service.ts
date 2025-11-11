import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Inscription {
  date_creation: string;
  formateur_id: any;
  id?: number;
  utilisateur_id: number;
  formation_id: number;
  date_inscription?: string;
  statut?: 'en attente' | 'confirmé' | 'terminé' | 'annulé';
  apprenant_nom?: string;
  email?: string;
  formation_titre?: string;
  formateur_nom?: string;
  formateur_email?: string;
  description?: string;
  duree?: number;
  niveau?: string;
  prix?: number;
}

export interface InscriptionResponse {
  success: boolean;
  data: Inscription[];
  count: number;
  stats?: {
    total: number;
    en_attente: number;
    confirmé: number;
    terminé: number;
    annulé: number;
  };
  message?: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  inscription_id?: number;
}

export interface CreateInscription {
  utilisateur_id: number;
  formation_id: number;
  statut?: 'en attente' | 'confirmé' | 'terminé' | 'annulé';
  date_creation?: string;
  formateur_id?: any;
}

@Injectable({
  providedIn: 'root'
})
export class InscriptionService {
  private apiBase = 'http://localhost/gestion_formation/inscriptions';
  private http = inject(HttpClient);

  getInscriptions(): Observable<InscriptionResponse> {
    return this.http.get<InscriptionResponse>(`${this.apiBase}/get_inscriptions.php`);
  }

  getInscription(id: number): Observable<{success: boolean; data: Inscription; message?: string}> {
    return this.http.get<{success: boolean; data: Inscription; message?: string}>(
      `${this.apiBase}/get_inscription.php?id=${id}`
    );
  }

  getInscriptionsByUser(utilisateurId: number): Observable<InscriptionResponse> {
    return this.http.get<InscriptionResponse>(
      `${this.apiBase}/get_inscriptions_by_user.php?utilisateur_id=${utilisateurId}`
    );
  }

  getInscriptionsByFormation(formationId: number): Observable<InscriptionResponse> {
    return this.http.get<InscriptionResponse>(
      `${this.apiBase}/get_inscriptions_by_formation.php?formation_id=${formationId}`
    );
  }

  getInscriptionsByFormateur(formateurId: number): Observable<InscriptionResponse> {
    return this.http.get<InscriptionResponse>(
      `${this.apiBase}/get_inscriptions_by_formateur.php?formateur_id=${formateurId}`
    );
  }

  checkInscriptionExists(utilisateurId: number, formationId: number): Observable<{success: boolean; exists: boolean; inscription?: Inscription}> {
    return this.http.get<{success: boolean; exists: boolean; inscription?: Inscription}>(
      `${this.apiBase}/check_inscription.php?utilisateur_id=${utilisateurId}&formation_id=${formationId}`
    );
  }

  addInscription(inscription: CreateInscription): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiBase}/add_inscription.php`, inscription);
  }

// Dans inscription.service.ts
updateInscription(id: number, statut: 'en attente' | 'confirmé' | 'terminé' | 'annulé' | undefined): Observable<ApiResponse> {
  // Fournir une valeur par défaut si statut est undefined
  const finalStatut = statut || 'en attente';
  return this.http.put<ApiResponse>(`${this.apiBase}/update_inscription.php`, { id, statut: finalStatut });
}

  updateInscriptionComplete(inscription: Inscription): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.apiBase}/update_inscription_complete.php`, inscription);
  }

  cancelInscription(id: number): Observable<ApiResponse> {
    return this.http.put<ApiResponse>(`${this.apiBase}/update_inscription.php`, { 
      id, 
      statut: 'annulé'
    });
  }

  deleteInscription(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiBase}/delete_inscription.php`, {
      body: { id }
    });
  }
}