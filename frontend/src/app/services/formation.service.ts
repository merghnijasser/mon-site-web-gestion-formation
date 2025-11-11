import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
export interface Formation {
  id?: number;
  titre: string;
  description: string;
  duree: number;
  niveau: 'débutant' | 'intermédiaire' | 'avancé';
  formateur_id: number;
  formateur_nom?: string;
  date_creation?: string;
  prix: number;
  total_inscriptions?: number; // Nouveau champ
}
export interface FormationResponse {
  success: boolean;
  data: Formation[];
  count: number;
}
export interface FormationByIdResponse {
  success: boolean;
  data: Formation;
}
export interface ApiResponse {
  success: boolean;
  message: string;
  formation_id?: number;
}
@Injectable({
  providedIn: 'root'
})
export class FormationService {
  private apiBase = 'http://localhost/gestion_formation/formations';
  private http = inject(HttpClient);
  // Récupérer toutes les formations
  getFormations(): Observable<FormationResponse> {
    return this.http.get<FormationResponse>(`${this.apiBase}/get_formations.php`);
  }
  // Récupérer une formation par ID
  getFormationById(id: number): Observable<FormationByIdResponse> {
    return this.http.get<FormationByIdResponse>(`${this.apiBase}/get_formation_by_id.php?id=${id}`);
  }
  // Récupérer les formations d'un formateur spécifique
  getFormationsByFormateur(formateurId: number): Observable<FormationResponse> {
    return this.http.get<FormationResponse>(`${this.apiBase}/get_formations_by_formateur.php?formateur_id=${formateurId}`);
  }
  // Ajouter une formation
  addFormation(formation: Omit<Formation, 'id' | 'date_creation' | 'formateur_nom' | 'total_inscriptions'>): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiBase}/add_formation.php`, formation);
  }
  // Modifier une formation
  updateFormation(id: number, formation: Omit<Formation, 'id' | 'date_creation' | 'formateur_nom' | 'total_inscriptions'>): Observable<ApiResponse> {
    const updateData = { id, ...formation };
    return this.http.put<ApiResponse>(`${this.apiBase}/update_formation.php`, updateData);
  }
  // Supprimer une formation
  deleteFormation(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiBase}/delete_formation.php`, {
      body: { id }
    });
  }
}