import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css'],
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet]
})
export class AdminComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  user: any;
  isSidebarOpen = true;
  currentRoute = '';
  currentDate = new Date();

  ngOnInit() {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/login']);
      return;
    }

    this.user = this.authService.getUser();
    
    // Surveiller les changements de route
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.currentRoute = event.urlAfterRedirects.split('/').pop() || 'dashboard';
      });
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  // Navigation rapide
  navigateTo(route: string) {
    this.router.navigate(['/admin', route]);
  }

  getRouteTitle(): string {
    const titles: { [key: string]: string } = {
      'dashboard': 'Tableau de Bord',
      'users': 'Gestion des Utilisateurs',
      'formations': 'Gestion des Formations',
      'inscriptions': 'Gestion des Inscriptions',
      'statistics': 'Statistiques et Rapports'
    };
    return titles[this.currentRoute] || 'Administration';
  }

  getRouteDescription(): string {
    const descriptions: { [key: string]: string } = {
      'dashboard': 'Vue d\'ensemble de votre plateforme de formation',
      'users': 'Gérez les utilisateurs de votre plateforme',
      'formations': 'Créez et gérez votre catalogue de formations',
      'inscriptions': 'Suivez et gérez toutes les inscriptions',
      'statistics': 'Analyse détaillée des performances de votre plateforme'
    };
    return descriptions[this.currentRoute] || 'Panel d\'administration';
  }
}