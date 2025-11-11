import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UtilisateurService, Utilisateur } from '../../../services/utilisateur.service';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css'],
  standalone: true,
  imports: [CommonModule, FormsModule]
})
export class UsersComponent implements OnInit {
  private userService = inject(UtilisateurService);

  users: Utilisateur[] = [];
  filteredUsers: Utilisateur[] = [];
  loading = true;
  searchTerm = '';
  roleFilter = '';
  statusFilter = '';

  // Modal & édition
  showModal = false;
  editMode = false;
  editUserId: number | null = null;

  newUser: Omit<Utilisateur, 'id' | 'date_creation' | 'formations_count'> = {
    nom: '',
    email: '',
    password: '',
    role: 'apprenant',
    statut: 'actif'
  };

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading = true;
    this.userService.getUtilisateurs().subscribe({
      next: (response) => {
        if (response.success) {
          this.users = response.data;
          this.filteredUsers = response.data;
        } else {
          console.error('Erreur lors du chargement des utilisateurs');
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur:', error);
        this.loading = false;
      }
    });
  }

  applyFilters() {
    this.filteredUsers = this.users.filter(user => {
      const searchMatch = user.nom.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      const roleMatch = !this.roleFilter || user.role === this.roleFilter;
      const statusMatch = !this.statusFilter || user.statut === this.statusFilter;

      return searchMatch && roleMatch && statusMatch;
    });
  }

  openAddModal() {
    this.editMode = false;
    this.editUserId = null;
    this.newUser = {
      nom: '',
      email: '',
      password: '',
      role: 'apprenant',
      statut: 'actif'
    };
    this.showModal = true;
  }

  openEditModal(user: Utilisateur) {
    this.editMode = true;
    this.editUserId = user.id!;
    this.newUser = {
      nom: user.nom,
      email: user.email,
      password: '',
      role: user.role,
      statut: user.statut
    };
    this.showModal = true;
  }

  addUser() {
    if (!this.newUser.nom || !this.newUser.email || !this.newUser.password) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    this.userService.addUtilisateur(this.newUser).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadUsers();
          this.showModal = false;
          alert('Utilisateur ajouté avec succès');
        } else {
          alert('Erreur: ' + response.message);
        }
      },
      error: (error) => {
        console.error('Erreur:', error);
        alert('Erreur de connexion au serveur');
      }
    });
  }

  updateUser() {
    if (!this.newUser.nom || !this.newUser.email || !this.newUser.role || !this.newUser.statut) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    this.userService.updateUtilisateur(this.editUserId!, {
      nom: this.newUser.nom,
      email: this.newUser.email,
      role: this.newUser.role,
      statut: this.newUser.statut
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadUsers();
          this.showModal = false;
          this.editMode = false;
          alert('Utilisateur modifié avec succès');
        } else {
          alert('Erreur: ' + response.message);
        }
      },
      error: (error) => {
        console.error('Erreur:', error);
        alert('Erreur de connexion au serveur');
      }
    });
  }

  toggleStatus(user: Utilisateur) {
    const newStatus = user.statut === 'actif' ? 'inactif' : 'actif';
    const action = newStatus === 'actif' ? 'activation' : 'désactivation';

    if (confirm(`Êtes-vous sûr de vouloir ${action} cet utilisateur ?`)) {
      this.userService.updateUtilisateur(user.id!, {
        nom: user.nom,
        email: user.email,
        role: user.role,
        statut: newStatus
      }).subscribe({
        next: (response) => {
          if (response.success) {
            user.statut = newStatus;
            alert(`Utilisateur ${newStatus === 'actif' ? 'activé' : 'désactivé'} avec succès`);
          } else {
            alert('Erreur lors de la mise à jour: ' + response.message);
          }
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur de connexion au serveur');
        }
      });
    }
  }

  deleteUser(id: number) {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.')) {
      this.userService.deleteUtilisateur(id).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadUsers();
            alert('Utilisateur supprimé avec succès');
          } else {
            alert('Erreur lors de la suppression: ' + response.message);
          }
        },
        error: (error) => {
          console.error('Erreur:', error);
          alert('Erreur de connexion au serveur');
        }
      });
    }
  }

  getRoleClass(role: string) {
    switch (role) {
      case 'admin': return 'bg-red-100 text-red-800';
      case 'formateur': return 'bg-blue-100 text-blue-800';
      case 'apprenant': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusClass(status: string) {
    return status === 'actif' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
  }
  // Méthodes à ajouter dans la classe UsersComponent
getAvatarColor(name: string): string {
  const colors = [
    '#3498db', '#e74c3c', '#9b59b6', '#f39c12',
    '#1abc9c', '#34495e', '#d35400', '#27ae60',
    '#8e44ad', '#c0392b', '#16a085', '#2980b9'
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}
getRoleIcon(role: string): string {
  const icons = {
    'admin': 'fas fa-crown',
    'formateur': 'fas fa-chalkboard-teacher',
    'apprenant': 'fas fa-user-graduate'
  };
  return icons[role as keyof typeof icons] || 'fas fa-user';
}
getStatusIcon(status: string): string {
  return status === 'actif' ? 'fas fa-check-circle' : 'fas fa-times-circle';
}
}
