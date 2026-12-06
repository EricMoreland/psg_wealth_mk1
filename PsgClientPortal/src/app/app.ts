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
  private clientService = inject(ClientService)

  clients = signal<Client[]>([]);
  errorMessage = signal<string>('');

  fullName = signal<string>('');
  riskProfile = signal<string>('Moderate');
  isFicaVerified = signal<boolean>(false);

  ngOnInit(): void {
    this.loadClients();
  }

  loadClients(): void {
    this.clientService.getClients().subscribe({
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

    this.clientService.createClient(newClient).subscribe({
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

  editingClient = signal<Client | null>(null);

  deleteClient(id: number): void {
    this.clientService.deleteClient(id).subscribe({
      next: () => {
        this.clients.update((currentClients) => 
        currentClients.filter((client) => client.id !== id)
      );
      this.errorMessage.set('');
      },
      error: (err) => {
        console.error('Error deleting client:', err);
        this.errorMessage.set('Failed to delete client.')
      }
    });
  }

  startEdit(client: Client): void {
    this.editingClient.set({ ...client });
    this.errorMessage.set('');
  }

  cancelEdit(): void {
    this.editingClient.set(null);
    this.errorMessage.set('');
  }

  saveEdit(): void {
    const draft = this.editingClient();
    if (!draft) {
      return;
   }

   const trimmedName = draft.fullName.trim();
   if (!trimmedName) {
    this.errorMessage.set('Full Name cannot be empty.');
      return;
    }

    const updatedClient: Client = {
      ...draft,
      fullName: trimmedName
    };

    this.clientService.updateClient(updatedClient.id, updatedClient).subscribe({
      next: () => {
        // Replace the matching client in the signal array immutably
        this.clients.update((currentClients) =>
          currentClients.map((c) => (c.id === updatedClient.id ? updatedClient : c))
        );
        this.editingClient.set(null);
        this.errorMessage.set('');
      },
      error: (err) => {
        console.error('Error updating client:', err);
        this.errorMessage.set('Failed to update client.');
      }
    });
  }
}
