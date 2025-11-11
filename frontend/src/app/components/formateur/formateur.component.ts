import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, FormsModule } from '@angular/forms';

import { FormationService, Formation } from '../../services/formation.service';
import { InscriptionService, Inscription } from '../../services/inscription.service';
import { AuthService } from '../../services/auth.service';
@Component({
  selector: 'app-formateur',
  templateUrl: './formateur.component.html',
  styleUrls: ['./formateur.component.css'],
  standalone: true,
  imports: [
    CommonModule, 
    ReactiveFormsModule, 
    FormsModule // ← AJOUT ICI
  ]
})
export class FormateurComponent implements OnInit {
  private formationService = inject(FormationService);
  private inscriptionService = inject(InscriptionService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  // Données
  mesFormations: Formation[] = [];
  inscriptions: Inscription[] = [];
  user: any;
  
  // États
  loading: boolean = true;
  showForm: boolean = false;
  isEditing: boolean = false;
  currentFormationId: number | null = null;
  errorMessage: string = '';
  successMessage: string = '';

  // Filtres
  filterStatut: string = 'tous';
  searchTerm: string = '';

  // Formulaire
  formationForm = this.fb.group({
    titre: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    duree: [0, [Validators.required, Validators.min(1)]],
    niveau: ['débutant' as Formation['niveau'], [Validators.required]],
    prix: [0, [Validators.required, Validators.min(0)]]
  });

  ngOnInit() {
    if (!this.authService.isFormateur()) {
      this.router.navigate(['/login']);
      return;
    }

    this.user = this.authService.getUser();
    this.loadData();
  }

  // 🔄 Charger toutes les données
  loadData() {
    this.loading = true;
    this.errorMessage = '';

    // Charger les formations et inscriptions en parallèle
    Promise.all([
      this.loadMesFormations(),
      this.loadInscriptions()
    ]).finally(() => {
      this.loading = false;
    });
  }

  // 🔄 Charger mes formations
  private loadMesFormations(): Promise<void> {
    return new Promise((resolve) => {
      this.formationService.getFormationsByFormateur(this.user.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.mesFormations = response.data;
          } else {
            this.errorMessage = 'Erreur lors du chargement des formations';
          }
          resolve();
        },
        error: (error) => {
          console.error('Erreur formations:', error);
          this.errorMessage = 'Erreur de connexion au serveur';
          resolve();
        }
      });
    });
  }

  // 🔄 Charger les inscriptions
  private loadInscriptions(): Promise<void> {
    return new Promise((resolve) => {
      this.inscriptionService.getInscriptionsByFormateur(this.user.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.inscriptions = response.data;
          } else {
            this.errorMessage = 'Erreur lors du chargement des inscriptions';
          }
          resolve();
        },
        error: (error) => {
          console.error('Erreur inscriptions:', error);
          this.errorMessage = 'Erreur de connexion au serveur';
          resolve();
        }
      });
    });
  }

  // ➕ Ajouter une formation
  addFormation() {
    this.showForm = true;
    this.isEditing = false;
    this.currentFormationId = null;
    this.formationForm.reset({
      titre: '',
      description: '',
      duree: 0,
      niveau: 'débutant',
      prix: 0
    });
    this.scrollToTop();
  }

  // ✏️ Modifier une formation
  editFormation(formation: Formation) {
    this.showForm = true;
    this.isEditing = true;
    this.currentFormationId = formation.id!;
    
    this.formationForm.patchValue({
      titre: formation.titre,
      description: formation.description,
      duree: formation.duree,
      niveau: formation.niveau,
      prix: formation.prix
    });
    
    this.scrollToTop();
  }

  // 💾 Sauvegarder la formation
  saveFormation() {
    if (this.formationForm.valid) {
      const formationData = {
        titre: this.formationForm.value.titre!,
        description: this.formationForm.value.description!,
        duree: this.formationForm.value.duree!,
        niveau: this.formationForm.value.niveau!,
        prix: this.formationForm.value.prix!,
        formateur_id: this.user.id
      };

      const operation = this.isEditing && this.currentFormationId ?
        this.formationService.updateFormation(this.currentFormationId, formationData) :
        this.formationService.addFormation(formationData);

      operation.subscribe({
        next: (response) => {
          if (response.success) {
            this.showForm = false;
            this.loadData();
            this.successMessage = this.isEditing ? 
              'Formation modifiée avec succès!' : 
              'Formation ajoutée avec succès!';
            
            this.clearMessagesAfterDelay();
          } else {
            this.errorMessage = response.message || 'Erreur lors de l\'opération';
          }
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Erreur de connexion';
          console.error('Erreur sauvegarde:', error);
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  // 🗑️ Supprimer une formation
  deleteFormation(formationId: number, formation: Formation) {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la formation "${formation.titre}"?`)) {
      this.formationService.deleteFormation(formationId).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadData();
            this.successMessage = 'Formation supprimée avec succès!';
            this.clearMessagesAfterDelay();
          } else {
            this.errorMessage = response.message || 'Erreur lors de la suppression';
          }
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 
            'Impossible de supprimer : des inscriptions sont associées à cette formation';
        }
      });
    }
  }

  // 🔄 Changer statut inscription
  updateInscriptionStatut(inscriptionId: number, statut: Inscription['statut'], inscription: Inscription) {
    const action = statut === 'confirmé' ? 'confirmer' : 'refuser';
    const apprenantNom = inscription.apprenant_nom || 'cet apprenant';
    
    if (confirm(`Êtes-vous sûr de vouloir ${action} l'inscription de ${apprenantNom}?`)) {
      this.inscriptionService.updateInscription(inscriptionId, statut).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadInscriptions();
            this.successMessage = `Inscription ${statut} avec succès!`;
            this.clearMessagesAfterDelay();
          } else {
            this.errorMessage = response.message || 'Erreur lors de la mise à jour';
          }
        },
        error: (error) => {
          this.errorMessage = error.error?.message || 'Erreur de connexion';
        }
      });
    }
  }

  // ❌ Annuler formulaire
  cancelForm() {
    this.showForm = false;
    this.formationForm.reset();
  }

  // 📊 Statistiques
  getStats() {
    const stats = {
      totalFormations: this.mesFormations.length,
      totalInscriptions: this.inscriptions.length,
      inscriptionsEnAttente: this.inscriptions.filter(i => i.statut === 'en attente').length,
      inscriptionsConfirmees: this.inscriptions.filter(i => i.statut === 'confirmé').length,
      inscriptionsTerminees: this.inscriptions.filter(i => i.statut === 'terminé').length,
      inscriptionsAnnulees: this.inscriptions.filter(i => i.statut === 'annulé').length
    };

    return stats;
  }

  // 👥 Compter les inscriptions par formation
  getInscriptionsCount(formationId: number): number {
    return this.inscriptions.filter(inscription => 
      inscription.formation_id === formationId
    ).length;
  }

  // 🔍 Filtrer les inscriptions
  get filteredInscriptions() {
    let filtered = this.inscriptions;

    // Filtre par statut
    if (this.filterStatut !== 'tous') {
      filtered = filtered.filter(inscription => 
        inscription.statut === this.filterStatut
      );
    }

    // Filtre par recherche
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(inscription =>
        inscription.apprenant_nom?.toLowerCase().includes(term) ||
        inscription.formation_titre?.toLowerCase().includes(term) ||
        inscription.email?.toLowerCase().includes(term)
      );
    }

    return filtered;
  }

  // 🎯 Obtenir le nom du statut en français
  getStatutDisplay(statut: string): string {
    const statuts: { [key: string]: string } = {
      'en attente': 'En attente',
      'confirmé': 'Confirmé',
      'terminé': 'Terminé',
      'annulé': 'Annulé'
    };
    return statuts[statut] || statut;
  }

  // 🎯 Obtenir la couleur du badge de niveau
  getNiveauColor(niveau: string): string {
    switch(niveau) {
      case 'débutant': return '#10b981';
      case 'intermédiaire': return '#f59e0b';
      case 'avancé': return '#ef4444';
      default: return '#6b7280';
    }
  }

  // 🎯 Obtenir l'icône du niveau
  getNiveauIcon(niveau: string): string {
    switch(niveau) {
      case 'débutant': return '🟢';
      case 'intermédiaire': return '🟡';
      case 'avancé': return '🔴';
      default: return '⚪';
    }
  }

  // 📧 Contacter un apprenant
  contactApprenant(email: string) {
    window.location.href = `mailto:${email}`;
  }

  // 🔄 Rafraîchir les données
  refreshData() {
    this.loadData();
    this.successMessage = 'Données rafraîchies!';
    this.clearMessagesAfterDelay();
  }

  // 🚨 Gestion des messages
  private clearMessagesAfterDelay() {
    setTimeout(() => {
      this.successMessage = '';
      this.errorMessage = '';
    }, 5000);
  }

  // 📍 Défiler vers le haut
  private scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // 📝 Marquer tous les champs comme touchés (validation)
  private markFormGroupTouched() {
    Object.keys(this.formationForm.controls).forEach(key => {
      const control = this.formationForm.get(key);
      control?.markAsTouched();
    });
  }

  // 💰 Formater le prix
  formatPrix(prix: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(prix);
  }

  // ⏱️ Formater la durée
  formatDuree(duree: number): string {
    if (duree < 60) return `${duree}h`;
    const jours = Math.ceil(duree / 8);
    return `${jours} jour${jours > 1 ? 's' : ''}`;
  }

  // 📅 Formater la date
  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('fr-FR');
  }

  // 🔍 Réinitialiser les filtres
  resetFilters() {
    this.filterStatut = 'tous';
    this.searchTerm = '';
  }

  // 📤 Exporter les données (simulation)
  exportData() {
    const data = {
      formations: this.mesFormations,
      inscriptions: this.inscriptions,
      stats: this.getStats(),
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `export-formateur-${this.user.id}-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    this.successMessage = 'Données exportées avec succès!';
    this.clearMessagesAfterDelay();
  }
}