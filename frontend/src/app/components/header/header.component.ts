import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
  standalone: true,
  imports: [CommonModule, RouterLink] // Ajout de RouterLink ici
})
export class HeaderComponent implements OnInit {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  user: any = null;
  userRole: string = '';

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      if (user) {
        this.userRole = this.getRoleDisplay(user.role);
      }
    });
  }

  getRoleDisplay(role: string): string {
    switch(role) {
      case 'admin': return 'Administrateur';
      case 'formateur': return 'Formateur';
      case 'apprenant': return 'Apprenant';
      default: return 'Utilisateur';
    }
  }

  getRoleIcon(role: string): string {
    switch(role) {
      case 'admin': return '👑';
      case 'formateur': return '👨‍🏫';
      case 'apprenant': return '👨‍🎓';
      default: return '👤';
    }
  }

  logout() {
    this.authService.logout();
  }

  goToDashboard() {
    if (this.user) {
      switch(this.user.role) {
        case 'admin':
          this.router.navigate(['/admin']);
          break;
        case 'formateur':
          this.router.navigate(['/formateur']);
          break;
        case 'apprenant':
          this.router.navigate(['/apprenant']);
          break;
      }
    }
  }
}