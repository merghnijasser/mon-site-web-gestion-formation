import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatistiqueService, DashboardStats } from '../../../services/statistique.service';

@Component({
  selector: 'app-statistics',
  templateUrl: './statistics.component.html',
  styleUrls: ['./statistics.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class StatisticsComponent implements OnInit {
  private statsService = inject(StatistiqueService);
  
  dashboardStats: DashboardStats | null = null;
  formationsStats: any = null;
  usersStats: any = null;
  loading = true;
  activeTab = 'general';

  // Définir les niveaux comme constante
  readonly niveaux = ['débutant', 'intermédiaire', 'avancé'] as const;

  ngOnInit() {
    this.loadAllStats();
  }

  loadAllStats() {
    this.loading = true;
    
    this.statsService.getDashboardStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.dashboardStats = response.data;
        }
      },
      error: (err) => {
        console.error('Erreur stats générales:', err);
      }
    });

    this.statsService.getFormationsStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.formationsStats = response.data;
        }
      },
      error: (err) => {
        console.error('Erreur stats formations:', err);
      }
    });

    this.statsService.getUsersStats().subscribe({
      next: (response) => {
        if (response.success) {
          this.usersStats = response.data;
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur stats utilisateurs:', err);
        this.loading = false;
      }
    });
  }

  setActiveTab(tab: string) {
    this.activeTab = tab;
  }

  calculatePercentage(value: number, total: number): number {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  }

  getProgressBarClass(percentage: number): string {
    if (percentage >= 80) return 'progress-high';
    if (percentage >= 50) return 'progress-medium';
    return 'progress-low';
  }

  // Nouvelle méthode pour obtenir le nombre maximum d'inscriptions
  getMaxInscriptions(): number {
    if (!this.dashboardStats?.inscriptions_par_mois?.length) return 1;
    
    const counts = this.dashboardStats.inscriptions_par_mois.map((month) => month.count);
    return Math.max(...counts, 1); // Au moins 1 pour éviter la division par zéro
  }

  // Méthode helper pour accéder aux données de niveau de façon sécurisée
  getNiveauCount(niveau: string): number {
    if (!this.dashboardStats?.formations_par_niveau) return 0;
    
    const niveaux = this.dashboardStats.formations_par_niveau;
    switch (niveau) {
      case 'débutant': return niveaux.débutant;
      case 'intermédiaire': return niveaux.intermédiaire;
      case 'avancé': return niveaux.avancé;
      default: return 0;
    }
  }
}