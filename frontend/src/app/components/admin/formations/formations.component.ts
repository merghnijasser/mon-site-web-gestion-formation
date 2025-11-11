import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormationService, Formation } from '../../../services/formation.service';
@Component({
  selector: 'app-formations',
  templateUrl: './formations.component.html',
  styleUrls: ['./formations.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class FormationsComponent implements OnInit {
  private formationService = inject(FormationService);

  formations: Formation[] = [];
  filteredFormations: Formation[] = [];
  loading = true;
  searchTerm = '';
  niveauFilter = '';
  showAddForm = false;
  editingFormation: Formation | null = null;
  errorMessage: string = '';

  newFormation: Omit<Formation, 'id' | 'date_creation' | 'formateur_nom' | 'total_inscriptions'> = {
    titre: '',
    description: '',
    duree: 0,
    niveau: 'débutant',
    formateur_id: 1,
    prix: 0
  };

  ngOnInit() {
    this.loadFormations();
  }

  loadFormations() {
    this.loading = true;
    this.errorMessage = '';

    this.formationService.getFormations().subscribe({
      next: (response) => {
        if (response.success) {
          this.formations = response.data;
          this.filteredFormations = [...this.formations];
        } else {
          this.errorMessage = 'Erreur lors du chargement des formations';
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur API:', error);
        this.errorMessage = 'Impossible de charger les formations. Vérifiez votre connexion.';
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.filteredFormations = this.formations.filter(formation => {
      const matchesSearch = formation.titre.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                           formation.description.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesNiveau = !this.niveauFilter || formation.niveau === this.niveauFilter;
      
      return matchesSearch && matchesNiveau;
    });
  }

  getNiveauBadgeClass(niveau: string): string {
    const classes: { [key: string]: string } = {
      'débutant': 'badge-debutant',
      'intermédiaire': 'badge-intermediaire',
      'avancé': 'badge-avance'
    };
    return classes[niveau] || 'badge-default';
  }

  toggleAddForm() {
    this.showAddForm = !this.showAddForm;
    this.editingFormation = null;
    if (!this.showAddForm) {
      this.resetForm();
    }
  }

  startEdit(formation: Formation) {
    this.editingFormation = { ...formation };
    this.newFormation = {
      titre: formation.titre,
      description: formation.description,
      duree: formation.duree,
      niveau: formation.niveau,
      formateur_id: formation.formateur_id,
      prix: formation.prix
    };
    this.showAddForm = true;
  }

  resetForm() {
    this.newFormation = {
      titre: '',
      description: '',
      duree: 0,
      niveau: 'débutant',
      formateur_id: 1,
      prix: 0
    };
    this.editingFormation = null;
  }

  onSubmit() {
    if (this.editingFormation) {
      this.updateFormation();
    } else {
      this.addFormation();
    }
  }

  addFormation() {
    if (this.newFormation.titre && this.newFormation.description) {
      this.formationService.addFormation(this.newFormation).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Formation créée avec succès!');
            this.loadFormations();
            this.toggleAddForm();
          } else {
            alert('Erreur: ' + response.message);
          }
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de la création de la formation');
        }
      });
    } else {
      alert('Veuillez remplir tous les champs obligatoires');
    }
  }

  updateFormation() {
    if (this.editingFormation && this.newFormation.titre && this.newFormation.description) {
      this.formationService.updateFormation(this.editingFormation.id!, this.newFormation).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Formation modifiée avec succès!');
            this.loadFormations();
            this.toggleAddForm();
          } else {
            alert('Erreur: ' + response.message);
          }
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de la modification de la formation');
        }
      });
    }
  }

  deleteFormation(formationId: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette formation ?')) {
      this.formationService.deleteFormation(formationId).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Formation supprimée avec succès!');
            this.loadFormations();
          } else {
            alert('Erreur: ' + response.message);
          }
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur lors de la suppression de la formation');
        }
      });
    }
  }
}