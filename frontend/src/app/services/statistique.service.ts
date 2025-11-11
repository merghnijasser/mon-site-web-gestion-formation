import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface FormationsParNiveau {
  débutant: number;
  intermédiaire: number;
  avancé: number;
  [key: string]: number; // Signature d'index pour l'accès par chaîne
}

export interface UserRole {
  role: string;
  count: number;
}

export interface MonthlyInscription {
  mois: string;
  count: number;
}

export interface TopFormation {
  titre: string;
  description: string;
  niveau: string;
  prix: number;
  inscriptions: number;
}

export interface DashboardStats {
  total_users: number;
  total_formations: number;
  total_inscriptions: number;
  inscriptions_en_attente: number;
  inscriptions_confirmees: number;
  inscriptions_terminees: number;
  inscriptions_annulees: number;
  revenu_total: number;
  formateurs_actifs: number;
  apprenants_actifs: number;
  formations_par_niveau: FormationsParNiveau;
  inscriptions_par_mois: MonthlyInscription[];
  top_formations: TopFormation[];
  users_par_role: UserRole[];
}

export interface StatsResponse {
  success: boolean;
  data: DashboardStats;
}

@Injectable({
  providedIn: 'root'
})
export class StatistiqueService {
  private apiBase = 'http://localhost/gestion_formation';
  private http = inject(HttpClient);

  getDashboardStats(): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.apiBase}/stats/dashboard.php`);
  }

  getFormationsStats(): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/stats/formations.php`);
  }

  getUsersStats(): Observable<any> {
    return this.http.get<any>(`${this.apiBase}/stats/users.php`);
  }
}