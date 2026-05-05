import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Module } from '../../models/message.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class SidebarComponent {
  modules = signal<Module[]>([
    { id: '01', title: 'DSA Fundamentals', active: true },
    // { id: '02', title: 'Linked List Reversal', active: true },
    // { id: '03', title: 'Sliding Window Patterns', active: false },
    // { id: '04', title: 'Dynamic Programming', active: false },
  ]);
}