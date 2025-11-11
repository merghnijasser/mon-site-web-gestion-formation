import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Utilisateur {
  id?: number;
  nom: string;
  email: string;
  password?: string;
  role: 'admin' | 'formateur' | 'apprenant';
  date_creation?: string;
  statut: 'actif' | 'inactif';
  formations_count?: number;
}

export interface UtilisateurResponse {
  success: boolean;
  data: Utilisateur[];
  count: number;
  role?: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  user_id?: number;
}

@Injectable({
  providedIn: 'root'
})
export class UtilisateurService {
  private apiBase = 'http://localhost/gestion_formation/utilisateurs';
  private http = inject(HttpClient);

  // Récupérer tous les utilisateurs (sauf admin)
  getUtilisateurs(): Observable<UtilisateurResponse> {
    return this.http.get<UtilisateurResponse>(`${this.apiBase}/get_utilisateurs.php`);
  }

  // Récupérer par rôle
  getUtilisateursByRole(role: 'formateur' | 'apprenant'): Observable<UtilisateurResponse> {
    return this.http.get<UtilisateurResponse>(`${this.apiBase}/get_utilisateurs_by_role.php?role=${role}`);
  }

  // Récupérer un utilisateur par ID
  getUtilisateurById(id: number): Observable<{ success: boolean; data: Utilisateur }> {
    return this.http.get<{ success: boolean; data: Utilisateur }>(`${this.apiBase}/get_utilisateur_by_id.php?id=${id}`);
  }

  // Récupérer seulement les formateurs actifs
  getFormateursActifs(): Observable<UtilisateurResponse> {
    return this.http.get<UtilisateurResponse>(`${this.apiBase}/get_formateurs_actifs.php`);
  }

  // Ajouter un utilisateur
  addUtilisateur(utilisateur: Omit<Utilisateur, 'id' | 'date_creation' | 'formations_count'>): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.apiBase}/add_utilisateur.php`, utilisateur);
  }

  // Modifier un utilisateur (sans le mot de passe)
  updateUtilisateur(id: number, utilisateur: Omit<Utilisateur, 'id' | 'date_creation' | 'password' | 'formations_count'>): Observable<ApiResponse> {
    const updateData = { id, ...utilisateur };
    return this.http.put<ApiResponse>(`${this.apiBase}/update_utilisateur.php`, updateData);
  }

  // Supprimer un utilisateur
  deleteUtilisateur(id: number): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.apiBase}/delete_utilisateur.php`, {
      body: { id }
    });
  }
}
