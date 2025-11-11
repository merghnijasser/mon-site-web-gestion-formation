import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InscriptionService, Inscription } from '../../../services/inscription.service';

interface Utilisateur {
  id: number;
  nom: string;
  email: string;
  type: string;
}

interface Formation {
  id: number;
  titre: string;
  description: string;
  formateur_id: number;
}

interface Formateur {
  id: number;
  nom: string;
  email: string;
}

@Component({
  selector: 'app-inscriptions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="inscriptions-page">
      <!-- En-tête de page -->
      <div class="page-header">
        <h1 class="page-title">
          <span class="icon">📋</span>
          Gestion des Inscriptions
        </h1>
        <p class="page-subtitle">Gérez toutes les inscriptions aux formations</p>
      </div>

      <!-- Carte des statistiques -->
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-icon total">📊</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.total || 0 }}</div>
            <div class="stat-label">Total</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon pending">⏳</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.['en_attente'] || 0 }}</div>
            <div class="stat-label">En attente</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon confirmed">✅</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.['confirmé'] || 0 }}</div>
            <div class="stat-label">Confirmées</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon completed">🎓</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.['terminé'] || 0 }}</div>
            <div class="stat-label">Terminées</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon cancelled">❌</div>
          <div class="stat-info">
            <div class="stat-number">{{ stats?.['annulé'] || 0 }}</div>
            <div class="stat-label">Annulées</div>
          </div>
        </div>
      </div>

      <!-- Carte du formulaire -->
      <div class="form-card">
        <div class="card-header">
          <h3>{{'➕ Ajouter une inscription' }}</h3>
          <button *ngIf="editingInscription" 
                  (click)="cancelEdit()" 
                  class="btn btn-outline">
            Annuler
          </button>
        </div>
        
        <form (ngSubmit)="onSubmit()" #inscriptionForm="ngForm" class="form-grid">
          <div class="form-group">
            <label for="utilisateur_id" class="form-label">
              <span class="label-icon">👤</span>
              Apprenant
            </label>
            <select 
              id="utilisateur_id" 
              name="utilisateur_id" 
              [(ngModel)]="newInscription.utilisateur_id" 
              required
              class="form-select">
              <option value="">Choisir un apprenant...</option>
              <option *ngFor="let user of utilisateurs" [value]="user.id">
                {{ user.nom }} ({{ user.email }})
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="formation_id" class="form-label">
              <span class="label-icon">📚</span>
              Formation
            </label>
            <select 
              id="formation_id" 
              name="formation_id" 
              [(ngModel)]="newInscription.formation_id" 
              required
              (change)="onFormationChange()"
              class="form-select">
              <option value="">Choisir une formation...</option>
              <option *ngFor="let formation of formations" [value]="formation.id">
                {{ formation.titre }}
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="formateur_id" class="form-label">
              <span class="label-icon">👨‍🏫</span>
              Formateur
            </label>
            <select 
              id="formateur_id" 
              name="formateur_id" 
              [(ngModel)]="newInscription.formateur_id" 
              required
              class="form-select">
              <option value="">Choisir un formateur...</option>
              <option *ngFor="let formateur of formateurs" [value]="formateur.id">
                {{ formateur.nom }} ({{ formateur.email }})
              </option>
            </select>
          </div>

          <div class="form-group">
            <label for="statut" class="form-label">
              <span class="label-icon">📊</span>
              Statut
            </label>
            <select 
              id="statut" 
              name="statut" 
              [(ngModel)]="newInscription.statut" 
              class="form-select">
              <option value="en attente">⏳ En attente</option>
              <option value="confirmé">✅ Confirmé</option>
              <option value="terminé">🎓 Terminé</option>
              <option value="annulé">❌ Annulé</option>
            </select>
          </div>

          <div class="form-actions">
            <button type="submit" [disabled]="adding" class="btn btn-primary">
              <span *ngIf="adding" class="spinner"></span>
              {{ adding ? 'Traitement...' : (editingInscription ? 'Modifier' : 'Ajouter une inscription') }}
            </button>
          </div>

          <div *ngIf="addMessage" 
               [class]="addError ? 'message error' : 'message success'">
            {{ addMessage }}
          </div>
        </form>
      </div>

      <!-- Carte de la liste -->
      <div class="list-card">
        <div class="card-header">
          <h3>📋 Consulter les inscriptions</h3>
          <div class="card-actions">
            <button (click)="loadInscriptions()" class="btn btn-outline">
              🔄 Actualiser
            </button>
          </div>
        </div>

        <!-- Messages d'erreur -->
        <div *ngIf="errorMessage" class="message error">
          {{ errorMessage }}
        </div>

        <!-- Tableau -->
        <div class="table-container" *ngIf="inscriptions.length > 0">
          <table class="data-table">
            <thead>
              <tr>
                <th>Formation</th>
                <th>Formateur</th>
                <th>Apprenant</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inscription of inscriptions" 
                  [class.editing-row]="editingInscription?.id === inscription.id">
                <td class="formation-cell">
                  <div class="formation-title">{{ inscription.formation_titre }}</div>
                </td>
                <td>
                  <div class="user-info">
                    <div class="user-name">{{ inscription.formateur_nom }}</div>
                    <div class="user-email">{{ inscription.formateur_email }}</div>
                  </div>
                </td>
                <td>
                  <div class="user-info">
                    <div class="user-name">{{ inscription.apprenant_nom }}</div>
                    <div class="user-email">{{ inscription.email }}</div>
                  </div>
                </td>
                <td class="date-cell">
                  {{ formatDate(inscription.date_inscription) }}
                </td>
                <td>
                  <span class="status-badge" [class]="getStatutClass(inscription.statut)">
                    {{ getStatutDisplay(inscription.statut) }}
                  </span>
                </td>
                <td class="actions-cell">
                  <div class="action-buttons">
                    <button (click)="editInscription(inscription)" 
                            class="btn-icon edit" 
                            title="Modifier">
                      ✏️
                    </button>
                    <button (click)="updateStatut(inscription.id!, 'confirmé')" 
                            *ngIf="inscription.statut === 'en attente'" 
                            class="btn-icon confirm" 
                            title="Confirmer">
                      ✅
                    </button>
                    <button (click)="updateStatut(inscription.id!, 'terminé')" 
                            *ngIf="inscription.statut === 'confirmé'" 
                            class="btn-icon complete" 
                            title="Terminer">
                      🎓
                    </button>
                    <button (click)="updateStatut(inscription.id!, 'annulé')" 
                            *ngIf="inscription.statut !== 'annulé' && inscription.statut !== 'terminé'" 
                            class="btn-icon cancel" 
                            title="Annuler">
                      ❌
                    </button>
                    <button (click)="deleteInscription(inscription.id!)" 
                            class="btn-icon delete" 
                            title="Supprimer">
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- État vide -->
        <div *ngIf="inscriptions.length === 0 && !loading && !errorMessage" class="empty-state">
          <div class="empty-icon">📋</div>
          <h3>Aucune inscription</h3>
          <p>Commencez par ajouter une nouvelle inscription</p>
        </div>

        <!-- Chargement -->
        <div *ngIf="loading" class="loading-state">
          <div class="spinner"></div>
          <p>Chargement des inscriptions...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .inscriptions-page {
      padding: 24px;
      max-width: 1400px;
      margin: 0 auto;
      background: #f8fafc;
      min-height: 100vh;
    }

    .page-header {
      text-align: center;
      margin-bottom: 32px;
    }

    .page-title {
      font-size: 2.5rem;
      font-weight: 700;
      color: #1e293b;
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }

    .page-subtitle {
      font-size: 1.1rem;
      color: #64748b;
      margin: 0;
    }

    .stats-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .stat-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      display: flex;
      align-items: center;
      gap: 16px;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .stat-icon {
      font-size: 2rem;
      padding: 12px;
      border-radius: 8px;
    }

    .stat-icon.total { background: #e0f2fe; }
    .stat-icon.pending { background: #fef3c7; }
    .stat-icon.confirmed { background: #dcfce7; }
    .stat-icon.completed { background: #f3e8ff; }
    .stat-icon.cancelled { background: #fee2e2; }

    .stat-info {
      flex: 1;
    }

    .stat-number {
      font-size: 2rem;
      font-weight: 700;
      color: #1e293b;
      line-height: 1;
    }

    .stat-label {
      font-size: 0.875rem;
      color: #64748b;
      font-weight: 500;
    }

    .form-card, .list-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      margin-bottom: 24px;
      overflow: hidden;
    }

    .card-header {
      padding: 24px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .card-header h3 {
      margin: 0;
      color: #1e293b;
      font-size: 1.25rem;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .form-grid {
      padding: 24px;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #374151;
      margin-bottom: 8px;
    }

    .label-icon {
      font-size: 1.1rem;
    }

    .form-select {
      padding: 12px;
      border: 2px solid #e2e8f0;
      border-radius: 8px;
      font-size: 0.95rem;
      transition: border-color 0.2s;
    }

    .form-select:focus {
      outline: none;
      border-color: #3b82f6;
    }

    .form-actions {
      grid-column: 1 / -1;
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .btn {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .btn-primary {
      background: #3b82f6;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #2563eb;
    }

    .btn-outline {
      background: transparent;
      border: 2px solid #e2e8f0;
      color: #64748b;
    }

    .btn-outline:hover {
      border-color: #3b82f6;
      color: #3b82f6;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .message {
      padding: 16px;
      border-radius: 8px;
      margin-top: 16px;
    }

    .message.success {
      background: #dcfce7;
      color: #166534;
      border: 1px solid #bbf7d0;
    }

    .message.error {
      background: #fee2e2;
      color: #991b1b;
      border: 1px solid #fecaca;
    }

    .table-container {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th {
      background: #f8fafc;
      padding: 16px;
      text-align: left;
      font-weight: 600;
      color: #374151;
      border-bottom: 2px solid #e2e8f0;
    }

    .data-table td {
      padding: 16px;
      border-bottom: 1px solid #e2e8f0;
    }

    .data-table tr:hover {
      background: #f8fafc;
    }

    .editing-row {
      background: #fff7ed !important;
    }

    .formation-cell .formation-title {
      font-weight: 600;
      color: #1e293b;
    }

    .user-info .user-name {
      font-weight: 500;
      color: #1e293b;
    }

    .user-info .user-email {
      font-size: 0.875rem;
      color: #64748b;
    }

    .date-cell {
      color: #64748b;
      white-space: nowrap;
    }

    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-en-attente {
      background: #fef3c7;
      color: #92400e;
    }

    .status-confirmé {
      background: #dcfce7;
      color: #166534;
    }

    .status-terminé {
      background: #e0e7ff;
      color: #3730a3;
    }

    .status-annulé {
      background: #fee2e2;
      color: #991b1b;
    }

    .actions-cell {
      white-space: nowrap;
    }

    .action-buttons {
      display: flex;
      gap: 4px;
    }

    .btn-icon {
      padding: 8px;
      border: none;
      border-radius: 6px;
      background: transparent;
      cursor: pointer;
      transition: background-color 0.2s;
      font-size: 1rem;
    }

    .btn-icon:hover {
      background: #f1f5f9;
    }

    .btn-icon.edit:hover { background: #dbeafe; }
    .btn-icon.confirm:hover { background: #dcfce7; }
    .btn-icon.complete:hover { background: #e0e7ff; }
    .btn-icon.cancel:hover { background: #fee2e2; }
    .btn-icon.delete:hover { background: #fecaca; }

    .empty-state, .loading-state {
      padding: 64px 24px;
      text-align: center;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 16px;
    }

    .empty-state h3 {
      margin: 0 0 8px 0;
      color: #1e293b;
    }

    .empty-state p {
      color: #64748b;
      margin: 0;
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }

    .spinner {
      width: 32px;
      height: 32px;
      border: 3px solid #e2e8f0;
      border-top: 3px solid #3b82f6;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    @media (max-width: 768px) {
      .inscriptions-page {
        padding: 16px;
      }

      .page-title {
        font-size: 2rem;
      }

      .stats-cards {
        grid-template-columns: 1fr;
      }

      .form-grid {
        grid-template-columns: 1fr;
        padding: 16px;
      }

      .card-header {
        padding: 16px;
        flex-direction: column;
        gap: 12px;
        align-items: stretch;
      }

      .action-buttons {
        flex-wrap: wrap;
      }
    }
  `]
})
export class InscriptionsComponent implements OnInit {
  inscriptions: Inscription[] = [];
  utilisateurs: Utilisateur[] = [];
  formations: Formation[] = [];
  formateurs: Formateur[] = [];
  stats: any;
  loading: boolean = true;
  errorMessage: string = '';

  newInscription = {
    utilisateur_id: 0,
    formation_id: 0,
    formateur_id: 0,
    date_creation: new Date().toISOString().split('T')[0],
    statut: 'en attente' as 'en attente' | 'confirmé' | 'terminé' | 'annulé'
  };
  editingInscription: Inscription | null = null;
  adding: boolean = false;
  addMessage: string = '';
  addError: boolean = false;

  constructor(private inscriptionService: InscriptionService) {}

  ngOnInit() {
    this.loadInscriptions();
    this.loadReferenceData();
  }

  loadInscriptions() {
    this.loading = true;
    this.inscriptionService.getInscriptions().subscribe({
      next: (response) => {
        if (response.success) {
          this.inscriptions = response.data;
          this.stats = response.stats;
        } else {
          this.errorMessage = response.message || 'Erreur lors du chargement des inscriptions';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur:', error);
        this.errorMessage = 'Erreur de connexion au serveur';
        this.loading = false;
      }
    });
  }

  loadReferenceData() {
    this.loadUtilisateurs();
    this.loadFormations();
    this.loadFormateurs();
  }

  loadUtilisateurs() {
    this.utilisateurs = [
      { id: 1, nom: 'Jean Dupont', email: 'jean@email.com', type: 'apprenant' },
      { id: 2, nom: 'Marie Martin', email: 'marie@email.com', type: 'apprenant' },
      { id: 3, nom: 'Pierre Durand', email: 'pierre@email.com', type: 'apprenant' }
    ];
  }

  loadFormations() {
    this.formations = [
      { id: 1, titre: 'Angular Avancé', description: 'Formation Angular complète', formateur_id: 1 },
      { id: 2, titre: 'React Masterclass', description: 'Maîtrise de React', formateur_id: 2 },
      { id: 3, titre: 'Node.js Expert', description: 'Développement backend avec Node.js', formateur_id: 1 }
    ];
  }

  loadFormateurs() {
    this.formateurs = [
      { id: 1, nom: 'Dr. Smith', email: 'smith@email.com' },
      { id: 2, nom: 'Prof. Johnson', email: 'johnson@email.com' },
      { id: 3, nom: 'Mme Davis', email: 'davis@email.com' }
    ];
  }

  onFormationChange() {
    const formation = this.formations.find(f => f.id === this.newInscription.formation_id);
    if (formation) {
      this.newInscription.formateur_id = formation.formateur_id;
    }
  }

  onSubmit() {
    if (this.newInscription.utilisateur_id <= 0 || this.newInscription.formation_id <= 0) {
      this.addMessage = 'Veuillez sélectionner un apprenant et une formation';
      this.addError = true;
      return;
    }

    this.adding = true;
    this.addMessage = '';

    if (this.editingInscription) {
      this.updateInscription();
    } else {
      this.addInscription();
    }
  }

  addInscription() {
    this.inscriptionService.addInscription(this.newInscription).subscribe({
      next: (response) => {
        this.adding = false;
        if (response.success) {
          this.addMessage = 'Inscription ajoutée avec succès!';
          this.addError = false;
          this.resetForm();
          this.loadInscriptions();
        } else {
          this.addMessage = response.message || 'Erreur lors de l\'ajout de l\'inscription';
          this.addError = true;
        }
      },
      error: (error) => {
        this.adding = false;
        this.addMessage = 'Erreur de connexion au serveur lors de l\'ajout';
        this.addError = true;
        console.error('Erreur d\'ajout:', error);
      }
    });
  }

  editInscription(inscription: Inscription) {
    this.editingInscription = inscription;
    this.newInscription = {
      utilisateur_id: inscription.utilisateur_id,
      formation_id: inscription.formation_id,
      formateur_id: inscription.formateur_id,
      date_creation: inscription.date_creation || new Date().toISOString().split('T')[0],
      statut: inscription.statut || 'en attente'
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  updateInscription() {
    if (!this.editingInscription || !this.editingInscription.id) return;

    this.inscriptionService.updateInscription(
      this.editingInscription.id, 
      this.newInscription.statut
    ).subscribe({
      next: (response) => {
        this.adding = false;
        if (response.success) {
          this.addMessage = 'Inscription modifiée avec succès!';
          this.addError = false;
          this.resetForm();
          this.loadInscriptions();
        } else {
          this.addMessage = response.message || 'Erreur lors de la modification de l\'inscription';
          this.addError = true;
        }
      },
      error: (error) => {
        this.adding = false;
        this.addMessage = 'Erreur de connexion au serveur lors de la modification';
        this.addError = true;
        console.error('Erreur de modification:', error);
      }
    });
  }

  updateStatut(inscriptionId: number, statut: 'en attente' | 'confirmé' | 'terminé' | 'annulé') {
    this.inscriptionService.updateInscription(inscriptionId, statut).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadInscriptions();
        } else {
          this.errorMessage = response.message || 'Erreur lors de la mise à jour du statut';
        }
      },
      error: (error) => {
        console.error('Erreur:', error);
        this.errorMessage = 'Erreur de connexion au serveur';
      }
    });
  }

  deleteInscription(inscriptionId: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette inscription ?')) {
      this.inscriptionService.deleteInscription(inscriptionId).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadInscriptions();
          } else {
            this.errorMessage = response.message || 'Erreur lors de la suppression';
          }
        },
        error: (error) => {
          console.error('Erreur:', error);
          this.errorMessage = 'Erreur de connexion au serveur';
        }
      });
    }
  }

  cancelEdit() {
    this.editingInscription = null;
    this.resetForm();
  }

  resetForm() {
    this.newInscription = {
      utilisateur_id: 0,
      formation_id: 0,
      formateur_id: 0,
      date_creation: new Date().toISOString().split('T')[0],
      statut: 'en attente'
    };
    this.editingInscription = null;
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR');
  }

  getStatutClass(statut: string | undefined): string {
    if (!statut) return 'status-en-attente';
    return 'status-' + statut.replace(' ', '-');
  }

  getStatutDisplay(statut: string | undefined): string {
    if (!statut) return 'Non défini';
    
    const statuts: { [key: string]: string } = {
      'en attente': 'En attente',
      'confirmé': 'Confirmé',
      'terminé': 'Terminé',
      'annulé': 'Annulé'
    };
    return statuts[statut] || statut;
  }
}