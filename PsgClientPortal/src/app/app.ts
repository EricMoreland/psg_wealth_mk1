import { Component, signal, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ClientService } from './services/client.service';
import { Client } from './models/client.model';

@Component({
  selector: 'app-root',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private clientSerivice = inject(ClientService)

  clients = signal<Client[]>([]);
  errorMessage = signal<string>('');

  fullName = signal<string>('');
  riskProfile = signal<string>('Moderate');
  isFicaVerified = signal<boolean>(false);

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.clientSerivice.getClients().subscribe({
      next: (data) => {
        this.clients.set(data);
        this.errorMessage.set('');
      },
      error: (err) => {
        console.error('Error fetching clients:', err);
        this.errorMessage.set('Failed to load clients from the API.');
      }
    });
  }

  addClient(): void {
    const trimmedName = this.fullName().trim();
    if(!trimmedName) {
      this.errorMessage.set('Full Name is required.');
      return;
    }

    const newClient: Omit<Client, 'id'> = {
      fullName: trimmedName,
      riskProfile: this.riskProfile(),
      isFicaVerified: this.isFicaVerified(),
      holdings: []
    };

    this.clientSerivice.createClient(newClient).subscribe({
      next: (createdClient: Client) => {
        this.clients.update((currentClients) => [...currentClients, createdClient]);

        this.fullName.set('');
        this.riskProfile.set('Moderate');
        this.isFicaVerified.set(false);
        this.errorMessage.set('');
      },
      error: (err) => {
        console.error('Error creating client:', err);
        this.errorMessage.set('Failed to create client.');
      }
    });
  }
}
