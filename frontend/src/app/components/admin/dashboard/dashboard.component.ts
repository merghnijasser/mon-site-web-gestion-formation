import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardStats, StatistiqueService } from '../../../services/statistique.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule]
})
export class DashboardComponent implements OnInit {
  private statsService = inject(StatistiqueService);
  
  stats: DashboardStats | null = null;
  loading = true;
  error = '';

  // Définir les niveaux comme constante pour l'itération
  readonly niveaux = ['débutant', 'intermédiaire', 'avancé'] as const;

  ngOnInit() {
    this.loadDashboardStats();
  }

  loadDashboardStats() {
    this.loading = true;
    this.statsService.getDashboardStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.stats = response.data;
        } else {
          this.error = 'Erreur lors du chargement des statistiques';
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Erreur de connexion au serveur';
        this.loading = false;
        console.error('Erreur dashboard:', err);
      }
    });
  }

  getNiveauColor(niveau: string): string {
    const colors: { [key: string]: string } = {
      'débutant': 'bg-blue-100 text-blue-800',
      'intermédiaire': 'bg-green-100 text-green-800',
      'avancé': 'bg-purple-100 text-purple-800'
    };
    return colors[niveau] || 'bg-gray-100 text-gray-800';
  }

  // Nouvelle méthode pour obtenir la couleur du rôle
  getRoleColor(role: string): string {
    const colors: { [key: string]: string } = {
      'admin': 'red',
      'formateur': 'blue',
      'apprenant': 'green'
    };
    return colors[role] || 'gray';
  }

  // Méthode helper pour accéder aux données de niveau de façon sécurisée
  getNiveauCount(niveau: string): number {
    if (!this.stats?.formations_par_niveau) return 0;
    
    const niveaux = this.stats.formations_par_niveau;
    switch (niveau) {
      case 'débutant': return niveaux.débutant;
      case 'intermédiaire': return niveaux.intermédiaire;
      case 'avancé': return niveaux.avancé;
      default: return 0;
    }
  }
}