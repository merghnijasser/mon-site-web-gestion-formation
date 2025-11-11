import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InscriptionService, Inscription } from '../../services/inscription.service';
import { AuthService } from '../../services/auth.service';
import { FormationService, Formation } from '../../services/formation.service';

@Component({
  selector: 'app-apprenant',
  templateUrl: './apprenant.component.html',
  styleUrls: ['./apprenant.component.css'],
  standalone: true,
  imports: [CommonModule]
})
export class ApprenantComponent implements OnInit {
  private formationService = inject(FormationService);
  private inscriptionService = inject(InscriptionService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);
  
  // Données avec valeurs par défaut
  formations: Formation[] = [];
  mesInscriptions: Inscription[] = [];
  
  // États avec initialisation explicite
  loading: boolean = true;
  inscriptionsLoading: boolean = false;
  error: string = '';
  inscriptionsError: string = '';
  successMessage: string = '';
  activeTab: 'formations' | 'mes-inscriptions' = 'formations';
  
  // Utilisateur avec vérification de sécurité
  user: any = null;

  ngOnInit() {
    // Vérification robuste de l'authentification
    if (!this.authService.isLoggedIn()) {
      console.error('Utilisateur non connecté');
      return;
    }

    this.user = this.authService.getUser();
    
    if (!this.user || !this.user.id) {
      console.error('Données utilisateur invalides');
      this.error = 'Erreur de session utilisateur';
      this.loading = false;
      return;
    }

    console.log('Initialisation apprenant pour user:', this.user);
    this.loadFormations();
    this.loadMesInscriptions();
  }

  loadFormations() {
    this.loading = true;
    this.error = '';
    
    this.formationService.getFormations().subscribe({
      next: (response) => {
        this.loading = false;
        if (response && response.success) {
          this.formations = response.data || [];
        } else {
          this.error = (response && 'message' in response ? (response as any).message : undefined) || 'Erreur lors du chargement des formations';
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.loading = false;
        this.error = this.getErrorMessage(error, 'formations');
        this.cdr.detectChanges();
      }
    });
  }

  loadMesInscriptions() {
    // Vérification de sécurité
    if (!this.user?.id) {
      console.error('Impossible de charger les inscriptions: user ID manquant');
      this.inscriptionsError = 'Erreur de session utilisateur';
      this.inscriptionsLoading = false;
      return;
    }

    this.inscriptionsLoading = true;
    this.inscriptionsError = '';
    
    this.inscriptionService.getInscriptionsByUser(this.user.id).subscribe({
      next: (response) => {
        this.inscriptionsLoading = false;
        
        // Vérification robuste de la réponse
        if (response && response.success) {
          this.mesInscriptions = Array.isArray(response.data) ? response.data : [];
          console.log('Inscriptions chargées:', this.mesInscriptions.length);
        } else {
          this.inscriptionsError = (response && 'message' in response ? (response as any).message : undefined) || 'Erreur lors du chargement des inscriptions';
          this.mesInscriptions = [];
        }
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.inscriptionsLoading = false;
        this.inscriptionsError = this.getErrorMessage(error, 'inscriptions');
        this.mesInscriptions = [];
        this.cdr.detectChanges();
      }
    });
  }

  // S'inscrire à une formation avec vérifications
  sInscrire(formation: Formation) {
    // Vérifications de sécurité
    if (!formation || !formation.id) {
      this.error = 'Formation invalide';
      this.clearMessagesAfterDelay();
      return;
    }

    if (!this.user?.id) {
      this.error = 'Utilisateur non connecté';
      this.clearMessagesAfterDelay();
      return;
    }

    // Vérifier si déjà inscrit
    const alreadyRegistered = this.mesInscriptions.some(
      ins => ins.formation_id === formation.id && ins.statut !== 'annulé'
    );

    if (alreadyRegistered) {
      this.error = 'Vous êtes déjà inscrit à cette formation';
      this.clearMessagesAfterDelay();
      return;
    }

 // ...existing code...
const inscriptionData = {
  utilisateur_id: this.user.id,
  formation_id: formation.id,
  statut: 'en attente' as const,
  date_creation: new Date().toISOString(),     // add creation timestamp
  formateur_id: (formation as any).formateur_id ?? 0  // set appropriate formateur id (or null/0)
};
// ...existing code...

    this.inscriptionService.addInscription(inscriptionData).subscribe({
      next: (response) => {
        if (response && response.success) {
          this.successMessage = `Inscription à "${formation.titre}" envoyée! En attente de confirmation du formateur.`;
          this.loadMesInscriptions();
        } else {
          this.error = response?.message || 'Erreur lors de l\'inscription';
        }
        this.clearMessagesAfterDelay();
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.error = this.getErrorMessage(error, 'inscription');
        this.clearMessagesAfterDelay();
        this.cdr.detectChanges();
      }
    });
  }

  // Annuler une inscription avec vérifications
  annulerInscription(inscription: Inscription) {
    if (!inscription || !inscription.id || !inscription.formation_titre) {
      this.error = 'Inscription invalide';
      this.clearMessagesAfterDelay();
      return;
    }

    if (confirm(`Êtes-vous sûr de vouloir annuler votre inscription à "${inscription.formation_titre}"?`)) {
      this.inscriptionService.cancelInscription(inscription.id).subscribe({
        next: (response: any) => {
          if (response && response.success) {
            this.successMessage = 'Inscription annulée avec succès';
            this.loadMesInscriptions();
          } else {
            this.error = response?.message || 'Erreur lors de l\'annulation';
          }
          this.clearMessagesAfterDelay();
          this.cdr.detectChanges();
        },
        error: (error: any) => {
          this.error = this.getErrorMessage(error, 'annulation');
          this.clearMessagesAfterDelay();
          this.cdr.detectChanges();
        }
      });
    }
  }

  // Vérifier si l'utilisateur est déjà inscrit à une formation
  estInscrit(formationId: number | undefined): boolean {
    if (!formationId) return false;
    return this.mesInscriptions.some(
      ins => ins.formation_id === formationId && ins.statut !== 'annulé'
    );
  }

  // Obtenir le statut d'inscription pour une formation
  getStatutInscription(formationId: number | undefined): string {
    if (!formationId) return 'non-inscrit';
    const inscription = this.mesInscriptions.find(
      ins => ins.formation_id === formationId && ins.statut !== 'annulé'
    );
    return inscription?.statut || 'non-inscrit';
  }

  // Méthodes utilitaires avec valeurs par défaut sécurisées
  getNiveauColor(niveau: string | undefined): string {
    switch(niveau) {
      case 'débutant': return '#10b981';
      case 'intermédiaire': return '#f59e0b';
      case 'avancé': return '#ef4444';
      default: return '#6b7280';
    }
  }

  getNiveauIcon(niveau: string | undefined): string {
    switch(niveau) {
      case 'débutant': return '🟢';
      case 'intermédiaire': return '🟡';
      case 'avancé': return '🔴';
      default: return '⚪';
    }
  }

  getStatutColor(statut: string | undefined): string {
    switch(statut) {
      case 'en attente': return '#f59e0b';
      case 'confirmé': return '#10b981';
      case 'terminé': return '#3b82f6';
      case 'annulé': return '#ef4444';
      case 'non-inscrit': return '#6b7280';
      default: return '#6b7280';
    }
  }

  getStatutIcon(statut: string | undefined): string {
    switch(statut) {
      case 'en attente': return '⏳';
      case 'confirmé': return '✅';
      case 'terminé': return '🎓';
      case 'annulé': return '❌';
      case 'non-inscrit': return '📝';
      default: return '📝';
    }
  }

  getStatutText(statut: string | undefined): string {
    switch(statut) {
      case 'en attente': return 'En attente de confirmation';
      case 'confirmé': return 'Inscription confirmée';
      case 'terminé': return 'Formation terminée';
      case 'annulé': return 'Inscription annulée';
      case 'non-inscrit': return 'Non inscrit';
      default: return 'Non inscrit';
    }
  }

  getDureeText(duree: number | undefined): string {
    if (!duree || duree < 1) return '0h';
    if (duree < 60) return `${duree}h`;
    const jours = Math.ceil(duree / 8);
    return `${jours} jour${jours > 1 ? 's' : ''}`;
  }

  // Changer d'onglet
  setActiveTab(tab: 'formations' | 'mes-inscriptions') {
    this.activeTab = tab;
    this.cdr.detectChanges();
  }

  // Contacter le formateur avec vérification
  contacterFormateur(email: string | undefined) {
    if (!email) {
      this.error = 'Email du formateur non disponible';
      this.clearMessagesAfterDelay();
      return;
    }
    window.location.href = `mailto:${email}`;
  }

  // Gestion des messages d'erreur
  private getErrorMessage(error: any, context: string): string {
    if (error?.status === 0) {
      return 'Erreur de connexion au serveur';
    } else if (error?.message) {
      return error.message;
    } else if (error?.error?.message) {
      return error.error.message;
    } else {
      return `Erreur lors du chargement des ${context}`;
    }
  }

  // Gestion des messages
  private clearMessagesAfterDelay() {
    setTimeout(() => {
      this.successMessage = '';
      this.error = '';
      this.inscriptionsError = '';
      this.cdr.detectChanges();
    }, 5000);
  }

  // Réessayer le chargement
  retryLoad() {
    if (this.activeTab === 'formations') {
      this.loadFormations();
    } else {
      this.loadMesInscriptions();
    }
  }

  getNbInscriptionsEnAttente(): number {
    if (!this.mesInscriptions) {
      return 0;
    }
    return this.mesInscriptions.filter((inscription: Inscription) => inscription.statut === 'en attente').length;
  }

  getNbInscriptionsConfirmees(): number {
    if (!this.mesInscriptions) {
      return 0;
    }
    return this.mesInscriptions.filter((inscription: Inscription) => inscription.statut === 'confirmé').length;
  }

  trackInscriptionById(index: number, inscription: Inscription): any {
    return inscription && inscription.id ? inscription.id : index;
  }

  trackFormationById(index: number, formation: Formation): any {
    return formation && formation.id;
  }
}